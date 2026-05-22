const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createReview, getReviews, getReview, getSharedReview,
  updateReview, deleteReview, uploadFileReview, getAnalytics
} = require('../controllers/reviewController');

router.use(protect);

router.get('/analytics', getAnalytics);
router.get('/shared/:token', getSharedReview);
router.post('/upload', upload.single('file'), uploadFileReview);

router.route('/')
  .get(getReviews)
  .post(createReview);

router.route('/:id')
  .get(getReview)
  .put(updateReview)
  .delete(deleteReview);

module.exports = router;
