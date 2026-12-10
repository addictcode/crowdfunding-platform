const express = require('express');
const { getPledges, updatePledge, deletePledge } = require('../controllers/pledges.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, getPledges);
router.put('/:id', authenticate, updatePledge);
router.delete('/:id', authenticate, deletePledge);

module.exports = router;
