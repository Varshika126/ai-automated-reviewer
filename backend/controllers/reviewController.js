const CodeReview = require('../models/CodeReview');
const User = require('../models/User');
const { analyzeCode } = require('../services/codeAnalyzer');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

// Language detection from file extension
const detectLanguage = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const map = {
    '.js': 'javascript', '.jsx': 'javascript', '.ts': 'typescript', '.tsx': 'typescript',
    '.py': 'python', '.java': 'java', '.c': 'c', '.cpp': 'cpp', '.cc': 'cpp',
    '.cs': 'csharp', '.php': 'php', '.go': 'go', '.rs': 'rust',
    '.html': 'html', '.htm': 'html', '.css': 'css', '.scss': 'css'
  };
  return map[ext] || 'javascript';
};

// @desc    Create new code review
// @route   POST /api/reviews
const createReview = async (req, res) => {
  try {
    const { code, language, title } = req.body;

    if (!code || code.trim().length === 0) {
      return res.status(400).json({ error: 'Code is required' });
    }
    if (!language) {
      return res.status(400).json({ error: 'Language is required' });
    }
    if (code.length > 500000) {
      return res.status(400).json({ error: 'Code too large (max 500KB)' });
    }

    // Create review with pending status
    const review = await CodeReview.create({
      user: req.user._id,
      title: title || `${language} Review - ${new Date().toLocaleDateString()}`,
      language,
      originalCode: code,
      status: 'processing'
    });

    // Emit processing started
    if (req.io) {
      req.io.to(`review-${review._id}`).emit('review-started', { reviewId: review._id });
    }

    // Analyze code
    const analysis = await analyzeCode(code, language);

    // Update review with results
    review.issues = analysis.issues;
    review.metrics = analysis.metrics;
    review.scores = analysis.scores;
    review.optimizedCode = analysis.optimizedCode;
    review.recommendations = analysis.recommendations;
    review.summary = analysis.summary;
    review.reviewDuration = analysis.reviewDuration;
    review.status = 'completed';
    await review.save();

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        'stats.totalReviews': 1,
        'stats.totalIssuesFound': analysis.issues.length
      }
    });

    // Emit completion
    if (req.io) {
      req.io.to(`review-${review._id}`).emit('review-completed', { reviewId: review._id, scores: analysis.scores });
    }

    res.status(201).json({ success: true, review });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
};

// @desc    Get all reviews for user
// @route   GET /api/reviews
const getReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const language = req.query.language;
    const search = req.query.search;
    const bookmarked = req.query.bookmarked;

    const query = { user: req.user._id };
    if (language) query.language = language;
    if (bookmarked === 'true') query.isBookmarked = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } }
      ];
    }

    const [reviews, total] = await Promise.all([
      CodeReview.find(query)
        .select('-originalCode -optimizedCode')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      CodeReview.countDocuments(query)
    ]);

    res.json({
      success: true,
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
const getReview = async (req, res) => {
  try {
    const review = await CodeReview.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch review' });
  }
};

// @desc    Get shared review (public)
// @route   GET /api/reviews/shared/:token
const getSharedReview = async (req, res) => {
  try {
    const review = await CodeReview.findOne({
      shareToken: req.params.token,
      isPublic: true
    }).populate('user', 'username avatar');

    if (!review) {
      return res.status(404).json({ error: 'Shared review not found' });
    }

    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shared review' });
  }
};

// @desc    Update review (bookmark, share, title)
// @route   PUT /api/reviews/:id
const updateReview = async (req, res) => {
  try {
    const { isBookmarked, isPublic, title } = req.body;
    const review = await CodeReview.findOne({ _id: req.params.id, user: req.user._id });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (typeof isBookmarked !== 'undefined') review.isBookmarked = isBookmarked;
    if (typeof isPublic !== 'undefined') {
      review.isPublic = isPublic;
      if (isPublic && !review.shareToken) {
        review.shareToken = uuidv4();
      }
    }
    if (title) review.title = title;

    await review.save();
    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update review' });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
const deleteReview = async (req, res) => {
  try {
    const review = await CodeReview.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
};

// @desc    Upload file for review
// @route   POST /api/reviews/upload
const uploadFileReview = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const ext = path.extname(originalName).toLowerCase();

    let results = [];

    if (ext === '.zip') {
      // Handle ZIP file
      const zip = new AdmZip(filePath);
      const entries = zip.getEntries();

      for (const entry of entries) {
        if (!entry.isDirectory) {
          const entryExt = path.extname(entry.entryName).toLowerCase();
          const supportedExts = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', '.cs', '.php', '.go', '.rs', '.html', '.css'];

          if (supportedExts.includes(entryExt)) {
            const code = entry.getData().toString('utf8');
            const language = detectLanguage(entry.entryName);
            const analysis = await analyzeCode(code, language);

            const review = await CodeReview.create({
              user: req.user._id,
              title: entry.entryName,
              language,
              originalCode: code,
              ...analysis,
              status: 'completed'
            });

            results.push(review);
          }
        }
      }
    } else {
      // Single file
      const code = fs.readFileSync(filePath, 'utf8');
      const language = detectLanguage(originalName);
      const analysis = await analyzeCode(code, language);

      const review = await CodeReview.create({
        user: req.user._id,
        title: originalName,
        language,
        originalCode: code,
        ...analysis,
        status: 'completed'
      });

      results.push(review);
    }

    // Cleanup uploaded file
    fs.unlinkSync(filePath);

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'stats.totalReviews': results.length }
    });

    res.status(201).json({ success: true, reviews: results, count: results.length });
  } catch (error) {
    console.error('Upload review error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Failed to process uploaded file' });
  }
};

// @desc    Get analytics data
// @route   GET /api/reviews/analytics
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalReviews, languageStats, recentScores, issueStats] = await Promise.all([
      CodeReview.countDocuments({ user: userId }),
      CodeReview.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      CodeReview.find({ user: userId })
        .select('scores createdAt language')
        .sort({ createdAt: -1 })
        .limit(30),
      CodeReview.aggregate([
        { $match: { user: userId } },
        { $unwind: '$issues' },
        { $group: { _id: '$issues.type', count: { $sum: 1 } } }
      ])
    ]);

    const avgScore = recentScores.length > 0
      ? Math.round(recentScores.reduce((sum, r) => sum + (r.scores?.overall || 0), 0) / recentScores.length)
      : 0;

    res.json({
      success: true,
      analytics: {
        totalReviews,
        avgScore,
        languageStats,
        recentScores: recentScores.map(r => ({
          date: r.createdAt,
          score: r.scores?.overall || 0,
          language: r.language
        })),
        issueStats
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

module.exports = {
  createReview, getReviews, getReview, getSharedReview,
  updateReview, deleteReview, uploadFileReview, getAnalytics
};
