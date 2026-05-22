const Report = require('../models/Report');
const CodeReview = require('../models/CodeReview');
const { generatePDFReport } = require('../services/pdfGenerator');
const path = require('path');
const fs = require('fs');

// @desc    Generate PDF report
// @route   POST /api/reports/generate/:reviewId
const generateReport = async (req, res) => {
  try {
    const review = await CodeReview.findOne({
      _id: req.params.reviewId,
      user: req.user._id
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const { filePath, filename } = await generatePDFReport(review, req.user);
    const stats = fs.statSync(filePath);

    const report = await Report.create({
      user: req.user._id,
      review: review._id,
      title: `Report - ${review.title}`,
      format: 'pdf',
      filePath,
      fileSize: stats.size
    });

    res.json({
      success: true,
      report: {
        id: report._id,
        title: report.title,
        filename,
        fileSize: stats.size,
        createdAt: report.createdAt
      }
    });
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};

// @desc    Download report
// @route   GET /api/reports/download/:reportId
const downloadReport = async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.reportId,
      user: req.user._id
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (!fs.existsSync(report.filePath)) {
      return res.status(404).json({ error: 'Report file not found' });
    }

    report.downloadCount += 1;
    await report.save();

    const filename = path.basename(report.filePath);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.sendFile(report.filePath);
  } catch (error) {
    res.status(500).json({ error: 'Failed to download report' });
  }
};

// @desc    Get user reports
// @route   GET /api/reports
const getReports = async (req, res) => {
  try {
    const reports = await Report.find({ user: req.user._id })
      .populate('review', 'title language scores')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:reportId
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findOneAndDelete({
      _id: req.params.reportId,
      user: req.user._id
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (report.filePath && fs.existsSync(report.filePath)) {
      fs.unlinkSync(report.filePath);
    }

    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete report' });
  }
};

module.exports = { generateReport, downloadReport, getReports, deleteReport };
