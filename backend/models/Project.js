const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [100, 'Project name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  files: [{
    filename: String,
    originalName: String,
    language: String,
    size: Number,
    path: String,
    reviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'CodeReview' }
  }],
  totalFiles: { type: Number, default: 0 },
  totalIssues: { type: Number, default: 0 },
  averageScore: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['active', 'archived', 'processing'],
    default: 'active'
  },
  tags: [{ type: String }],
  isBookmarked: { type: Boolean, default: false }
}, { timestamps: true });

projectSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
