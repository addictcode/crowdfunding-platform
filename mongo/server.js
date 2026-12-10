require('dotenv').config({ quiet: true });

const http = require('http');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./db');
const campaignsRouter = require('./routes/campaigns.routes');
const messagesRouter = require('./routes/messages.routes');
const createSocketServer = require('./socket');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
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
      'DELETE /api/campaigns/:id/rewards/:rewardId': 'удалить награду',
      'GET /api/messages/:campaignId': 'история обсуждения проекта'
    },
    socket: 'Socket.IO на этом же порту, нужен JWT в handshake.auth.token'
  });
});

app.get('/health', (req, res) => {
  const isUp = mongoose.connection.readyState === 1;
  res.status(isUp ? 200 : 503).json({ status: isUp ? 'ok' : 'error', db: isUp ? 'up' : 'down' });
});

app.use('/api/campaigns', campaignsRouter);
app.use('/api/messages', messagesRouter);

app.use(notFoundHandler);
app.use(errorHandler);

connectDB(process.env.MONGO_URI)
  .then(() => {
    createSocketServer(server);
    server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
