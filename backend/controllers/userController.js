const User = require('../models/User');
const CodeReview = require('../models/CodeReview');

// @desc    Get user profile
// @route   GET /api/users/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Get review stats
    const reviewStats = await CodeReview.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          avgScore: { $avg: '$scores.overall' },
          totalIssues: { $sum: { $size: '$issues' } }
        }
      }
    ]);

    const stats = reviewStats[0] || { totalReviews: 0, avgScore: 0, totalIssues: 0 };

    res.json({
      success: true,
      user,
      stats: {
        totalReviews: stats.totalReviews,
        avgScore: Math.round(stats.avgScore || 0),
        totalIssues: stats.totalIssues
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { username, bio, avatar } = req.body;
    const updates = {};

    if (username) {
      const existing = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (existing) return res.status(400).json({ error: 'Username already taken' });
      updates.username = username;
    }
    if (typeof bio !== 'undefined') updates.bio = bio;
    if (typeof avatar !== 'undefined') updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// @desc    Update preferences
// @route   PUT /api/users/preferences
const updatePreferences = async (req, res) => {
  try {
    const { theme, editorTheme, fontSize, language, notifications } = req.body;
    const updates = {};

    if (theme) updates['preferences.theme'] = theme;
    if (editorTheme) updates['preferences.editorTheme'] = editorTheme;
    if (fontSize) updates['preferences.fontSize'] = fontSize;
    if (language) updates['preferences.language'] = language;
    if (typeof notifications !== 'undefined') updates['preferences.notifications'] = notifications;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update preferences' });
  }
};

// @desc    Change password
// @route   PUT /api/users/password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
};

// @desc    Delete account
// @route   DELETE /api/users/account
const deleteAccount = async (req, res) => {
  try {
    await CodeReview.deleteMany({ user: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete account' });
  }
};

module.exports = { getProfile, updateProfile, updatePreferences, changePassword, deleteAccount };
