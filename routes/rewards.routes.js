const express = require('express');
const { updateReward, deleteReward } = require('../controllers/rewards.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.put('/:id', authenticate, updateReward);
router.delete('/:id', authenticate, deleteReward);

module.exports = router;
