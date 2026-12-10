const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) throw new Error('Не задана переменная окружения MONGO_URI');
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
