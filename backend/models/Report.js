const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  review: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CodeReview',
    required: true
  },
  title: { type: String, default: 'Code Review Report' },
  format: {
    type: String,
    enum: ['pdf', 'json', 'html'],
    default: 'pdf'
  },
  filePath: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  downloadCount: { type: Number, default: 0 },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  }
}, { timestamps: true });

reportSchema.index({ user: 1, createdAt: -1 });
reportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Report', reportSchema);
