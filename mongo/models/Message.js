const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  campaignId: { type: Number, required: true },
  author: {
    id: { type: Number, required: true },
    name: { type: String, required: true }
  },
  text: { type: String, required: true, trim: true, maxlength: 500 }
}, { timestamps: true });

messageSchema.index({ campaignId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
