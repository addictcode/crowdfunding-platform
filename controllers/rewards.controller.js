const { Campaign, Reward } = require('../models');
const { validateReward } = require('../validators');
const { canManageCampaign } = require('../utils/access');

const fields = (body) => ({
  title: body.title.trim(),
  description: body.description?.trim() || null,
  minAmount: body.minAmount,
  stock: body.stock ?? null
});

async function getRewards(req, res, next) {
  try {
    const campaign = await Campaign.findByPk(Number(req.params.campaignId));
    if (!campaign) return next({ status: 404, message: 'Проект не найден' });
    const rewards = await Reward.findAll({ where: { campaignId: campaign.id }, order: [['minAmount', 'ASC']] });
    res.status(200).json({ count: rewards.length, data: rewards });
  } catch (err) {
    next(err);
  }
}

async function createReward(req, res, next) {
  try {
    const campaign = await Campaign.findByPk(Number(req.params.campaignId));
    if (!campaign) return next({ status: 404, message: 'Проект не найден' });
    if (!canManageCampaign(req.user, campaign)) {
      return next({ status: 403, message: 'Добавлять награды может только автор проекта или администратор' });
    }
    const errors = validateReward(req.body);
    if (errors.length) return next({ status: 400, message: 'Некорректные данные награды', details: errors });

    const reward = await Reward.create({ ...fields(req.body), campaignId: campaign.id });
    res.status(201).json(reward);
  } catch (err) {
    next(err);
  }
}

async function loadOwnReward(req, next) {
  const reward = await Reward.findByPk(Number(req.params.id), { include: { model: Campaign, as: 'campaign' } });
  if (!reward) return next({ status: 404, message: 'Награда не найдена' });
  if (!canManageCampaign(req.user, reward.campaign)) {
    return next({ status: 403, message: 'Изменять награды может только автор проекта или администратор' });
  }
  return reward;
}

async function updateReward(req, res, next) {
  try {
    const reward = await loadOwnReward(req, next);
    if (!reward) return;
    const errors = validateReward(req.body);
    if (errors.length) return next({ status: 400, message: 'Некорректные данные награды', details: errors });
    await reward.update(fields(req.body));
    res.status(200).json(reward);
  } catch (err) {
    next(err);
  }
}

async function deleteReward(req, res, next) {
  try {
    const reward = await loadOwnReward(req, next);
    if (!reward) return;
    await reward.destroy();
    res.status(200).json({ message: 'Награда удалена', id: reward.id });
  } catch (err) {
    next(err);
  }
}

module.exports = { getRewards, createReward, updateReward, deleteReward };
