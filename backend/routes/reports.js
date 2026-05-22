const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateReport, downloadReport, getReports, deleteReport } = require('../controllers/reportController');

router.use(protect);

router.get('/', getReports);
router.post('/generate/:reviewId', generateReport);
router.get('/download/:reportId', downloadReport);
router.delete('/:reportId', deleteReport);

module.exports = router;
