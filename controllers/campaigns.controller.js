const { Op } = require('sequelize');
const { Campaign, Reward } = require('../models');

// GET /api/campaigns?category=tech&search=игра
async function getAllCampaigns(req, res, next) {
  try {
    const { category, search } = req.query;
    const where = {};
    if (category) where.category = category;
    // поиск по названию без учёта регистра (ILIKE в PostgreSQL)
    if (search && search.trim()) where.title = { [Op.iLike]: `%${search.trim()}%` };

    const campaigns = await Campaign.findAll({
      where,
      include: { model: Reward, as: 'rewards' },
      order: [['id', 'ASC']]
    });

    res.status(200).json({
      count: campaigns.length,
      data: campaigns
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/campaigns/:id
async function getCampaignById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const campaign = await Campaign.findByPk(id, {
      include: { model: Reward, as: 'rewards' }
    });

    if (!campaign) {
      return next({ status: 404, message: `Проект с id=${id} не найден` });
    }

    res.status(200).json(campaign);
  } catch (err) {
    next(err);
  }
}

function validateCampaignInput(body) {
  const errors = [];

  if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('Поле "title" обязательно и должно быть непустой строкой');
  }
  if (!body.description || typeof body.description !== 'string') {
    errors.push('Поле "description" обязательно и должно быть строкой');
  }
  if (body.goalAmount === undefined || typeof body.goalAmount !== 'number' || body.goalAmount <= 0) {
    errors.push('Поле "goalAmount" обязательно и должно быть положительным числом');
  }
  if (body.rewards !== undefined && !Array.isArray(body.rewards)) {
    errors.push('Поле "rewards" должно быть массивом');
  }

  return errors;
}

// POST /api/campaigns
async function createCampaign(req, res, next) {
  try {
    const errors = validateCampaignInput(req.body);
    if (errors.length > 0) {
      return next({ status: 400, message: 'Некорректные данные проекта', details: errors });
    }

    const campaign = await Campaign.create({
      title: req.body.title.trim(),
      description: req.body.description,
      category: req.body.category || 'other',
      creator: req.body.creator || 'Аноним',
      goalAmount: req.body.goalAmount,
      currentAmount: req.body.currentAmount || 0,
      deadline: req.body.deadline || null,
      rewards: req.body.rewards || []
    }, {
      include: { model: Reward, as: 'rewards' }
    });

    res.status(201).json(campaign);
  } catch (err) {
    next(err);
  }
}

// PUT /api/campaigns/:id
async function updateCampaign(req, res, next) {
  try {
    const id = Number(req.params.id);
    const campaign = await Campaign.findByPk(id);

    if (!campaign) {
      return next({ status: 404, message: `Проект с id=${id} не найден` });
    }

    const errors = validateCampaignInput(req.body);
    if (errors.length > 0) {
      return next({ status: 400, message: 'Некорректные данные проекта', details: errors });
    }

    await Campaign.update({
      title: req.body.title.trim(),
      description: req.body.description,
      category: req.body.category || 'other',
      creator: req.body.creator || 'Аноним',
      goalAmount: req.body.goalAmount,
      currentAmount: req.body.currentAmount !== undefined ? req.body.currentAmount : campaign.currentAmount,
      deadline: req.body.deadline || null
    }, {
      where: { id }
    });

    const updatedCampaign = await Campaign.findByPk(id, {
      include: { model: Reward, as: 'rewards' }
    });

    res.status(200).json(updatedCampaign);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/campaigns/:id
async function deleteCampaign(req, res, next) {
  try {
    const id = Number(req.params.id);
    const campaign = await Campaign.findByPk(id);

    if (!campaign) {
      return next({ status: 404, message: `Проект с id=${id} не найден` });
    }

    await Campaign.destroy({ where: { id } });

    res.status(200).json({ message: 'Проект удалён', data: campaign });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign
};
