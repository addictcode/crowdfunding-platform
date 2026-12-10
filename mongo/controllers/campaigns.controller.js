const Campaign = require('../models/Campaign');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notFound = (id) => ({ status: 404, message: `Проект с id=${id} не найден` });

// GET /api/campaigns?category=tech&tag=эко&city=Минск&search=игра
async function getAllCampaigns(req, res, next) {
  try {
    const { category, tag, city, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (tag) filter.tags = tag;                         // массив содержит значение
    if (city) filter['creator.city'] = city;            // поиск по вложенному полю
    if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

    const campaigns = await Campaign.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: campaigns.length, data: campaigns });
  } catch (err) {
    next(err);
  }
}

// GET /api/campaigns/stats — агрегация по категориям
async function getStats(req, res, next) {
  try {
    const stats = await Campaign.aggregate([
      { $group: {
        _id: '$category',
        campaigns: { $sum: 1 },
        raised: { $sum: '$currentAmount' },
        goal: { $sum: '$goalAmount' },
        rewards: { $sum: { $size: '$rewards' } }
      } },
      { $sort: { raised: -1 } }
    ]);
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
}

// GET /api/campaigns/:id
async function getCampaignById(req, res, next) {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return next(notFound(req.params.id));
    res.status(200).json({ ...campaign.toObject(), fundedPercent: campaign.fundedPercent() });
  } catch (err) {
    next(err);
  }
}

// POST /api/campaigns
async function createCampaign(req, res, next) {
  try {
    const campaign = await Campaign.create(req.body);
    res.status(201).json(campaign);
  } catch (err) {
    next(err);
  }
}

// PUT /api/campaigns/:id
async function updateCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true
    });
    if (!campaign) return next(notFound(req.params.id));
    res.status(200).json(campaign);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/campaigns/:id — награды удаляются вместе с документом
async function deleteCampaign(req, res, next) {
  try {
    const campaign = await Campaign.findByIdAndDelete(req.params.id);
    if (!campaign) return next(notFound(req.params.id));
    res.status(200).json({ message: 'Проект удалён', data: campaign });
  } catch (err) {
    next(err);
  }
}

// POST /api/campaigns/:id/rewards — добавить награду во вложенный массив
async function addReward(req, res, next) {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return next(notFound(req.params.id));

    campaign.rewards.push(req.body);
    await campaign.save();
    res.status(201).json(campaign);
  } catch (err) {
    next(err);
  }
}

// POST /api/campaigns/:id/rewards/:rewardId/pledge — поддержать проект, выбрав награду
async function pledge(req, res, next) {
  try {
    const { id, rewardId } = req.params;
    const amount = Number(req.body.amount);

    const campaign = await Campaign.findById(id);
    if (!campaign) return next(notFound(id));
    const reward = campaign.rewards.id(rewardId);
    if (!reward) return next({ status: 404, message: `Награда с id=${rewardId} не найдена` });
    if (!amount || amount < reward.minAmount) {
      return next({ status: 400, message: `Для этой награды нужен взнос не меньше ${reward.minAmount}` });
    }

    // $ — позиционный оператор: обновляется именно найденный элемент массива
    const updated = await Campaign.findOneAndUpdate(
      { _id: id, 'rewards._id': rewardId },
      { $inc: { 'rewards.$.backersCount': 1, currentAmount: amount } },
      { returnDocument: 'after' }
    );
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/campaigns/:id/rewards/:rewardId — убрать награду из массива
async function deleteReward(req, res, next) {
  try {
    const { id, rewardId } = req.params;
    const campaign = await Campaign.findOneAndUpdate(
      { _id: id, 'rewards._id': rewardId },
      { $pull: { rewards: { _id: rewardId } } },
      { returnDocument: 'after' }
    );
    if (!campaign) return next({ status: 404, message: 'Проект или награда не найдены' });
    res.status(200).json(campaign);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllCampaigns, getStats, getCampaignById, createCampaign, updateCampaign, deleteCampaign,
  addReward, pledge, deleteReward
};
