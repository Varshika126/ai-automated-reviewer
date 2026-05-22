const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['error', 'warning', 'info', 'security', 'performance', 'style'],
    required: true
  },
  severity: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium'
  },
  line: { type: Number, default: 0 },
  column: { type: Number, default: 0 },
  message: { type: String, required: true },
  rule: { type: String, default: '' },
  suggestion: { type: String, default: '' },
  fixedCode: { type: String, default: '' }
}, { _id: false });

const metricsSchema = new mongoose.Schema({
  linesOfCode: { type: Number, default: 0 },
  cyclomaticComplexity: { type: Number, default: 0 },
  maintainabilityIndex: { type: Number, default: 0 },
  duplicateLines: { type: Number, default: 0 },
  commentRatio: { type: Number, default: 0 },
  functionCount: { type: Number, default: 0 },
  avgFunctionLength: { type: Number, default: 0 }
}, { _id: false });

const scoresSchema = new mongoose.Schema({
  overall: { type: Number, default: 0, min: 0, max: 100 },
  quality: { type: Number, default: 0, min: 0, max: 100 },
  security: { type: Number, default: 0, min: 0, max: 100 },
  performance: { type: Number, default: 0, min: 0, max: 100 },
  maintainability: { type: Number, default: 0, min: 0, max: 100 },
  readability: { type: Number, default: 0, min: 0, max: 100 }
}, { _id: false });

const codeReviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'Untitled Review',
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp', 'php', 'go', 'rust', 'html', 'css']
  },
  originalCode: {
    type: String,
    required: true,
    maxlength: [500000, 'Code too large']
  },
  optimizedCode: {
    type: String,
    default: ''
  },
  issues: [issueSchema],
  metrics: { type: metricsSchema, default: () => ({}) },
  scores: { type: scoresSchema, default: () => ({}) },
  summary: { type: String, default: '' },
  recommendations: [{ type: String }],
  tags: [{ type: String }],
  isBookmarked: { type: Boolean, default: false },
  isPublic: { type: Boolean, default: false },
  shareToken: { type: String, default: '' },
  reviewDuration: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  }
}, { timestamps: true });

codeReviewSchema.index({ user: 1, createdAt: -1 });
codeReviewSchema.index({ shareToken: 1 });
codeReviewSchema.index({ language: 1 });

module.exports = mongoose.model('CodeReview', codeReviewSchema);
