const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const SALT_ROUNDS = 10;
const PUBLIC_FIELDS = ['id', 'email', 'role', 'createdAt'];

function validateCredentials(body) {
  const errors = [];

  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push('Поле "email" обязательно и должно быть корректным адресом');
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 8) {
    errors.push('Поле "password" обязательно и должно содержать не менее 8 символов');
  }

  return errors;
}

// POST /auth/register
async function register(req, res, next) {
  try {
    const errors = validateCredentials(req.body);
    if (errors.length > 0) {
      return next({ status: 400, message: 'Некорректные данные для регистрации', details: errors });
    }

    const email = req.body.email.trim().toLowerCase();

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return next({ status: 409, message: 'Пользователь с таким email уже зарегистрирован' });
    }

    const passwordHash = await bcrypt.hash(req.body.password, SALT_ROUNDS);

    const user = await User.create({ email, passwordHash });

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
}

// POST /auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next({ status: 400, message: 'Укажите email и password' });
    }

    const user = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });

    const passwordOk = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
      return next({ status: 401, message: 'Неверный email или пароль' });
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    res.status(200).json({
      token,
      tokenType: 'Bearer',
      expiresIn,
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (err) {
    next(err);
  }
}

// GET /profile — данные текущего пользователя (маршрут защищён authenticate)
async function getProfile(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id, { attributes: PUBLIC_FIELDS });
    if (!user) {
      return next({ status: 404, message: 'Пользователь не найден' });
    }
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
}

// GET /auth/users — список пользователей, только для администратора
async function getAllUsers(req, res, next) {
  try {
    const users = await User.findAll({ attributes: PUBLIC_FIELDS, order: [['id', 'ASC']] });
    res.status(200).json({ count: users.length, data: users });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getProfile, getAllUsers };
