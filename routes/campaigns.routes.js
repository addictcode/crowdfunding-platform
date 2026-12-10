const express = require('express');
const router = express.Router();

const {
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign
} = require('../controllers/campaigns.controller');
const { authenticate, isAdmin } = require('../middleware/auth');

router.get('/', getAllCampaigns);
router.get('/:id', getCampaignById);

router.post('/', authenticate, createCampaign);
router.put('/:id', authenticate, updateCampaign);

router.delete('/:id', authenticate, isAdmin, deleteCampaign);

module.exports = router;
