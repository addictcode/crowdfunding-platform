const express = require('express');
const Message = require('../models/Message');

const router = express.Router();

router.get('/:campaignId', async (req, res, next) => {
  try {
    const campaignId = Number(req.params.campaignId);
    if (!Number.isInteger(campaignId)) return next({ status: 400, message: 'Некорректный id проекта' });
    const messages = await Message.find({ campaignId }).sort({ createdAt: 1 }).lean();
    res.json({ total: messages.length, data: messages });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
