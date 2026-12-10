const { Op } = require('sequelize');
const { sequelize, Campaign, Reward, Pledge, User } = require('../models');
const { validateCampaign } = require('../validators');
const { canManageCampaign } = require('../utils/access');

const OWNER = { model: User, as: 'owner', attributes: ['id', 'name'] };
const BACKERS = [sequelize.literal('(SELECT COUNT(*)::int FROM "Pledges" AS p WHERE p."campaignId" = "Campaign"."id")'), 'backersCount'];

async function findCampaign(id) {
  return Campaign.findByPk(Number(id), {
    attributes: { include: [BACKERS] },
    include: [OWNER, { model: Reward, as: 'rewards' }],
    order: [[{ model: Reward, as: 'rewards' }, 'minAmount', 'ASC']]
  });
}

async function withRewardStats(campaign) {
  const rows = await Pledge.findAll({
    attributes: ['rewardId', [sequelize.fn('COUNT', sequelize.col('id')), 'taken']],
    where: { campaignId: campaign.id, rewardId: { [Op.ne]: null } },
    group: ['rewardId'],
    raw: true
  });
  const taken = Object.fromEntries(rows.map((r) => [r.rewardId, Number(r.taken)]));
  const json = campaign.toJSON();
  json.rewards = json.rewards.map((r) => ({
    ...r,
    backersCount: taken[r.id] || 0,
    left: r.stock ? Math.max(r.stock - (taken[r.id] || 0), 0) : null
  }));
  return json;
}

function pickFields(body) {
  return {
    title: body.title.trim(),
    description: body.description.trim(),
    category: body.category || 'other',
    creator: body.creator?.trim() || null,
    goalAmount: body.goalAmount,
    deadline: body.deadline || null
  };
}

async function getAllCampaigns(req, res, next) {
  try {
    const { category, search, status, owner } = req.query;
    const where = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (owner) where.ownerId = Number(owner);
    if (search && search.trim()) where.title = { [Op.iLike]: `%${search.trim()}%` };

    const campaigns = await Campaign.findAll({
      where,
      attributes: { include: [BACKERS] },
      include: [OWNER, { model: Reward, as: 'rewards', attributes: ['id', 'title', 'minAmount'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({ count: campaigns.length, data: campaigns });
  } catch (err) {
    next(err);
  }
}

async function getCampaignById(req, res, next) {
  try {
    const campaign = await findCampaign(req.params.id);
    if (!campaign) return next({ status: 404, message: `Проект с id=${req.params.id} не найден` });
    res.status(200).json(await withRewardStats(campaign));
  } catch (err) {
    next(err);
  }
}

async function createCampaign(req, res, next) {
  try {
    const errors = validateCampaign(req.body);
    if (errors.length) return next({ status: 400, message: 'Некорректные данные проекта', details: errors });

    const created = await Campaign.create({
      ...pickFields(req.body),
      creator: req.body.creator?.trim() || req.user.name,
      ownerId: req.user.id,
      rewards: req.body.rewards || []
    }, { include: { model: Reward, as: 'rewards' } });

    res.status(201).json(await withRewardStats(await findCampaign(created.id)));
  } catch (err) {
    next(err);
  }
}

async function updateCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findByPk(Number(req.params.id));
    if (!campaign) return next({ status: 404, message: `Проект с id=${req.params.id} не найден` });
    if (!canManageCampaign(req.user, campaign)) {
      return next({ status: 403, message: 'Изменять проект может только его автор или администратор' });
    }

    const errors = validateCampaign(req.body);
    if (errors.length) return next({ status: 400, message: 'Некорректные данные проекта', details: errors });

    await campaign.update({
      ...pickFields(req.body),
      creator: req.body.creator?.trim() || campaign.creator,
      status: req.body.status || campaign.status
    });
    res.status(200).json(await withRewardStats(await findCampaign(campaign.id)));
  } catch (err) {
    next(err);
  }
}

async function deleteCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findByPk(Number(req.params.id));
    if (!campaign) return next({ status: 404, message: `Проект с id=${req.params.id} не найден` });
    if (!canManageCampaign(req.user, campaign)) {
      return next({ status: 403, message: 'Удалять проект может только его автор или администратор' });
    }
    await campaign.destroy();
    res.status(200).json({ message: 'Проект удалён', id: campaign.id });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllCampaigns, getCampaignById, createCampaign, updateCampaign, deleteCampaign };
