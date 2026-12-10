const express = require('express');
const router = express.Router();

const { register, login, getProfile, getAllUsers } = require('../controllers/auth.controller');
const { authenticate, isAdmin } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticate, getProfile);

// Цепочка middleware: сначала проверка токена, затем проверка роли
router.get('/users', authenticate, isAdmin, getAllUsers);

module.exports = router;
