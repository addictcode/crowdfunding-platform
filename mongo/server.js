require('dotenv').config({ quiet: true });

const express = require('express');
const connectDB = require('./db');
const campaignsRouter = require('./routes/campaigns.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'API краудфандинговой платформы (MongoDB + Mongoose)',
    endpoints: {
      'GET /api/campaigns': 'список (?category= ?tag= ?city= ?search=)',
      'GET /api/campaigns/stats': 'статистика по категориям (агрегация)',
      'GET /api/campaigns/:id': 'один проект',
      'POST /api/campaigns': 'создать проект вместе с наградами',
      'PUT /api/campaigns/:id': 'обновить проект',
      'DELETE /api/campaigns/:id': 'удалить проект',
      'POST /api/campaigns/:id/rewards': 'добавить награду',
      'POST /api/campaigns/:id/rewards/:rewardId/pledge': 'поддержать проект',
      'DELETE /api/campaigns/:id/rewards/:rewardId': 'удалить награду'
    }
  });
});

app.use('/api/campaigns', campaignsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
