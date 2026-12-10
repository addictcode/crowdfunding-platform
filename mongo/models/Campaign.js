const mongoose = require('mongoose');

// Награда хранится внутри документа проекта, отдельной коллекции нет
const rewardSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Название награды обязательно'], trim: true },
  description: { type: String, default: '' },
  minAmount: { type: Number, required: [true, 'Минимальная сумма обязательна'], min: [1, 'minAmount должен быть больше 0'] },
  backersCount: { type: Number, default: 0, min: 0 }
});

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Поле "title" обязательно'], trim: true },
  description: { type: String, required: [true, 'Поле "description" обязательно'] },
  category: {
    type: String,
    enum: { values: ['games', 'tech', 'film', 'art', 'other'], message: 'Неизвестная категория: {VALUE}' },
    default: 'other'
  },
  // Вложенный объект без своей схемы и без _id
  creator: {
    name: { type: String, default: 'Аноним' },
    city: { type: String, default: '' }
  },
  goalAmount: { type: Number, required: [true, 'Поле "goalAmount" обязательно'], min: [1, 'goalAmount должен быть больше 0'] },
  currentAmount: { type: Number, default: 0, min: 0 },
  deadline: Date,
  status: { type: String, enum: ['active', 'funded', 'closed'], default: 'active' },
  tags: [String],
  rewards: [rewardSchema]
}, { timestamps: true });

campaignSchema.index({ category: 1 });
campaignSchema.index({ tags: 1 });

campaignSchema.methods.fundedPercent = function () {
  return Math.round((this.currentAmount / this.goalAmount) * 100);
};

campaignSchema.statics.findByTag = function (tag) {
  return this.find({ tags: tag }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Campaign', campaignSchema);
