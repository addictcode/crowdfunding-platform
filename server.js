require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const campaignsRouter = require('./routes/campaigns.routes');
const rewardsRouter = require('./routes/rewards.routes');
const pledgesRouter = require('./routes/pledges.routes');
const authRouter = require('./routes/auth');
const { authenticate } = require('./middleware/auth');
const { getProfile } = require('./controllers/auth.controller');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// Разрешаем запросы из React-приложения, которое работает на другом порту
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'API краудфандинговой платформы с системой наград',
    endpoints: {
      'POST /auth/register, /auth/login': 'регистрация и вход, выдаёт JWT',
      'GET /auth/profile': 'текущий пользователь',
      'GET /auth/users': 'пользователи (admin)',
      'GET /api/campaigns, /api/campaigns/:id': 'каталог и карточка проекта',
      'POST, PUT, DELETE /api/campaigns[/:id]': 'проекты (автор или admin)',
      'GET, POST /api/campaigns/:id/rewards': 'награды проекта',
      'PUT, DELETE /api/rewards/:id': 'изменение и удаление награды',
      'GET, POST /api/campaigns/:id/pledges': 'спонсоры проекта и новая поддержка',
      'GET /api/pledges': 'мои поддержки (?all=true для admin)',
      'PUT, DELETE /api/pledges/:id': 'изменение и отмена поддержки'
    }
  });
});

app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

app.use('/auth', authRouter);
app.get('/profile', authenticate, getProfile);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/rewards', rewardsRouter);
app.use('/api/pledges', pledgesRouter);

app.use(notFoundHandler);
app.use(errorHandler);

// Без секрета подписать и проверить токены невозможно, поэтому не стартуем вовсе
if (!process.env.JWT_SECRET) {
  console.error('Не задана переменная окружения JWT_SECRET');
  process.exit(1);
}

sequelize.authenticate()
  .then(() => {
    console.log('Подключение к PostgreSQL установлено');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Не удалось подключиться к базе данных:', err.message);
    process.exit(1);
  });
