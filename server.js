require('dotenv').config({ quiet: true });

const express = require('express');
const campaignsRouter = require('./routes/campaigns.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'API краудфандинговой платформы с системой наград',
    endpoints: {
      'GET /api/campaigns': 'список проектов (поддерживает ?category= и ?search=)',
      'GET /api/campaigns/:id': 'один проект по id',
      'POST /api/campaigns': 'создать проект',
      'PUT /api/campaigns/:id': 'обновить проект',
      'DELETE /api/campaigns/:id': 'удалить проект'
    }
  });
});

app.use('/api/campaigns', campaignsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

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
