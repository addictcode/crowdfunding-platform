const express = require('express');
const campaigns = require('../controllers/campaigns.controller');
const rewards = require('../controllers/rewards.controller');
const pledges = require('../controllers/pledges.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', campaigns.getAllCampaigns);
router.get('/:id', campaigns.getCampaignById);
router.post('/', authenticate, campaigns.createCampaign);
router.put('/:id', authenticate, campaigns.updateCampaign);
router.delete('/:id', authenticate, campaigns.deleteCampaign);

router.get('/:campaignId/rewards', rewards.getRewards);
router.post('/:campaignId/rewards', authenticate, rewards.createReward);

router.get('/:campaignId/pledges', authenticate, pledges.getCampaignPledges);
router.post('/:campaignId/pledges', authenticate, pledges.createPledge);

module.exports = router;
