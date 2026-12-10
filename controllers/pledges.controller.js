const { sequelize, Campaign, Reward, Pledge, User } = require('../models');
const { validatePledge, checkPledgeAgainst } = require('../validators');
const { isAdmin, canManageCampaign, canManagePledge } = require('../utils/access');

const DETAILS = [
  { model: Campaign, as: 'campaign', attributes: ['id', 'title', 'status', 'goalAmount', 'currentAmount'] },
  { model: Reward, as: 'reward', attributes: ['id', 'title', 'minAmount'] },
  { model: User, as: 'backer', attributes: ['id', 'name'] }
];

class PledgeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function loadReward(rewardId, campaign, transaction) {
  if (!rewardId) return null;
  const reward = await Reward.findByPk(rewardId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!reward) throw new PledgeError(400, 'Награда не найдена');
  if (reward.stock) {
    const taken = await Pledge.count({ where: { rewardId: reward.id }, transaction });
    if (taken >= reward.stock) throw new PledgeError(409, `Награда «${reward.title}» закончилась`);
  }
  return reward;
}

async function applyDelta(campaign, delta, transaction) {
  const current = Number(campaign.currentAmount) + delta;
  const goal = Number(campaign.goalAmount);
  let status = campaign.status;
  if (status !== 'closed') status = current >= goal ? 'funded' : 'active';
  await campaign.update({ currentAmount: current, status }, { transaction });
}

async function getPledges(req, res, next) {
  try {
    const where = isAdmin(req.user) && req.query.all === 'true' ? {} : { userId: req.user.id };
    const pledges = await Pledge.findAll({ where, include: DETAILS, order: [['createdAt', 'DESC']] });
    res.status(200).json({ count: pledges.length, data: pledges });
  } catch (err) {
    next(err);
  }
}

async function getCampaignPledges(req, res, next) {
  try {
    const campaign = await Campaign.findByPk(Number(req.params.campaignId));
    if (!campaign) return next({ status: 404, message: 'Проект не найден' });
    if (!canManageCampaign(req.user, campaign)) {
      return next({ status: 403, message: 'Список спонсоров доступен автору проекта и администратору' });
    }
    const pledges = await Pledge.findAll({ where: { campaignId: campaign.id }, include: DETAILS, order: [['createdAt', 'DESC']] });
    res.status(200).json({ count: pledges.length, data: pledges });
  } catch (err) {
    next(err);
  }
}

async function createPledge(req, res, next) {
  const errors = validatePledge(req.body);
  if (errors.length) return next({ status: 400, message: 'Некорректные данные поддержки', details: errors });

  try {
    const pledge = await sequelize.transaction(async (transaction) => {
      const campaign = await Campaign.findByPk(Number(req.params.campaignId), { transaction, lock: transaction.LOCK.UPDATE });
      if (!campaign) throw new PledgeError(404, 'Проект не найден');
      const reward = await loadReward(req.body.rewardId, campaign, transaction);
      const problem = checkPledgeAgainst(campaign, reward, req.body.amount);
      if (problem) throw new PledgeError(400, problem);

      const created = await Pledge.create({
        amount: req.body.amount,
        comment: req.body.comment?.trim() || null,
        userId: req.user.id,
        campaignId: campaign.id,
        rewardId: reward ? reward.id : null
      }, { transaction });
      await applyDelta(campaign, req.body.amount, transaction);
      return created;
    });
    res.status(201).json(await Pledge.findByPk(pledge.id, { include: DETAILS }));
  } catch (err) {
    next(err);
  }
}

async function updatePledge(req, res, next) {
  const errors = validatePledge(req.body);
  if (errors.length) return next({ status: 400, message: 'Некорректные данные поддержки', details: errors });

  try {
    const id = await sequelize.transaction(async (transaction) => {
      const pledge = await Pledge.findByPk(Number(req.params.id), { transaction, lock: transaction.LOCK.UPDATE });
      if (!pledge) throw new PledgeError(404, 'Поддержка не найдена');
      if (!canManagePledge(req.user, pledge)) throw new PledgeError(403, 'Изменять можно только свою поддержку');

      const campaign = await Campaign.findByPk(pledge.campaignId, { transaction, lock: transaction.LOCK.UPDATE });
      const rewardId = req.body.rewardId === undefined ? pledge.rewardId : req.body.rewardId;
      const reward = rewardId === pledge.rewardId
        ? (rewardId ? await Reward.findByPk(rewardId, { transaction }) : null)
        : await loadReward(rewardId, campaign, transaction);
      const problem = checkPledgeAgainst(campaign, reward, req.body.amount);
      if (problem) throw new PledgeError(400, problem);

      const delta = req.body.amount - Number(pledge.amount);
      await pledge.update({
        amount: req.body.amount,
        comment: req.body.comment === undefined ? pledge.comment : req.body.comment?.trim() || null,
        rewardId: reward ? reward.id : null
      }, { transaction });
      await applyDelta(campaign, delta, transaction);
      return pledge.id;
    });
    res.status(200).json(await Pledge.findByPk(id, { include: DETAILS }));
  } catch (err) {
    next(err);
  }
}

async function deletePledge(req, res, next) {
  try {
    const id = await sequelize.transaction(async (transaction) => {
      const pledge = await Pledge.findByPk(Number(req.params.id), { transaction, lock: transaction.LOCK.UPDATE });
      if (!pledge) throw new PledgeError(404, 'Поддержка не найдена');
      if (!canManagePledge(req.user, pledge)) throw new PledgeError(403, 'Отменять можно только свою поддержку');
      const campaign = await Campaign.findByPk(pledge.campaignId, { transaction, lock: transaction.LOCK.UPDATE });
      if (campaign.status === 'closed') throw new PledgeError(400, 'Сбор закрыт, поддержку отменить нельзя');
      await pledge.destroy({ transaction });
      await applyDelta(campaign, -Number(pledge.amount), transaction);
      return pledge.id;
    });
    res.status(200).json({ message: 'Поддержка отменена', id });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPledges, getCampaignPledges, createPledge, updatePledge, deletePledge };
