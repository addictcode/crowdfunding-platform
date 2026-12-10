const express = require('express');
const router = express.Router();

const {
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign
} = require('../controllers/campaigns.controller');

router.get('/', getAllCampaigns);
router.get('/:id', getCampaignById);

router.post('/', createCampaign);
router.put('/:id', updateCampaign);

router.delete('/:id', deleteCampaign);

module.exports = router;
