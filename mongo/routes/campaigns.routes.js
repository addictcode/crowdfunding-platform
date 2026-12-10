const express = require('express');
const router = express.Router();
const c = require('../controllers/campaigns.controller');

router.get('/', c.getAllCampaigns);
router.get('/stats', c.getStats);          // до /:id, иначе "stats" примется за id
router.get('/:id', c.getCampaignById);
router.post('/', c.createCampaign);
router.put('/:id', c.updateCampaign);
router.delete('/:id', c.deleteCampaign);

router.post('/:id/rewards', c.addReward);
router.post('/:id/rewards/:rewardId/pledge', c.pledge);
router.delete('/:id/rewards/:rewardId', c.deleteReward);

module.exports = router;
