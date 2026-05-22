const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generatePDFReport = (review, user) => {
  return new Promise((resolve, reject) => {
    try {
      const reportsDir = path.join(__dirname, '../uploads/reports');
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      const filename = `report-${review._id}-${Date.now()}.pdf`;
      const filePath = path.join(reportsDir, filename);
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc.rect(0, 0, doc.page.width, 80).fill('#0f172a');
      doc.fillColor('#00d4ff').fontSize(24).font('Helvetica-Bold')
        .text('AI Code Reviewer', 50, 25);
      doc.fillColor('#94a3b8').fontSize(12).font('Helvetica')
        .text('Automated Code Analysis Report', 50, 55);

      doc.moveDown(3);

      // Review Info
      doc.fillColor('#1e293b').rect(50, 100, doc.page.width - 100, 80).fill();
      doc.fillColor('#f1f5f9').fontSize(16).font('Helvetica-Bold')
        .text(review.title || 'Code Review Report', 70, 115);
      doc.fillColor('#94a3b8').fontSize(11).font('Helvetica')
        .text(`Language: ${review.language?.toUpperCase() || 'N/A'}`, 70, 140)
        .text(`Reviewed by: ${user?.username || 'Anonymous'}`, 250, 140)
        .text(`Date: ${new Date(review.createdAt).toLocaleDateString()}`, 400, 140);

      doc.moveDown(5);

      // Scores Section
      doc.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold')
        .text('📊 Score Summary', 50, 200);

      const scores = review.scores || {};
      const scoreItems = [
        { label: 'Overall Score', value: scores.overall || 0, color: getScoreColor(scores.overall) },
        { label: 'Quality', value: scores.quality || 0, color: getScoreColor(scores.quality) },
        { label: 'Security', value: scores.security || 0, color: getScoreColor(scores.security) },
        { label: 'Performance', value: scores.performance || 0, color: getScoreColor(scores.performance) },
        { label: 'Maintainability', value: scores.maintainability || 0, color: getScoreColor(scores.maintainability) },
        { label: 'Readability', value: scores.readability || 0, color: getScoreColor(scores.readability) }
      ];

      let yPos = 225;
      scoreItems.forEach((item, i) => {
        const x = i % 3 === 0 ? 50 : i % 3 === 1 ? 220 : 390;
        if (i % 3 === 0 && i > 0) yPos += 50;

        doc.fillColor('#1e293b').rect(x, yPos, 150, 40).fill();
        doc.fillColor(item.color).fontSize(18).font('Helvetica-Bold')
          .text(`${item.value}`, x + 10, yPos + 5);
        doc.fillColor('#94a3b8').fontSize(9).font('Helvetica')
          .text(item.label, x + 10, yPos + 25);
      });

      yPos += 80;

      // Metrics
      doc.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold')
        .text('📈 Code Metrics', 50, yPos);
      yPos += 25;

      const metrics = review.metrics || {};
      const metricItems = [
        `Lines of Code: ${metrics.linesOfCode || 0}`,
        `Cyclomatic Complexity: ${metrics.cyclomaticComplexity || 0}`,
        `Maintainability Index: ${metrics.maintainabilityIndex || 0}`,
        `Duplicate Lines: ${metrics.duplicateLines || 0}`,
        `Comment Ratio: ${metrics.commentRatio || 0}%`,
        `Function Count: ${metrics.functionCount || 0}`
      ];

      metricItems.forEach(item => {
        doc.fillColor('#334155').fontSize(11).font('Helvetica')
          .text(`• ${item}`, 70, yPos);
        yPos += 18;
      });

      yPos += 15;

      // Issues Summary
      const issues = review.issues || [];
      const errors = issues.filter(i => i.type === 'error').length;
      const warnings = issues.filter(i => i.type === 'warning').length;
      const security = issues.filter(i => i.type === 'security').length;
      const performance = issues.filter(i => i.type === 'performance').length;

      doc.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold')
        .text('🔍 Issues Found', 50, yPos);
      yPos += 25;

      doc.fillColor('#ef4444').fontSize(12).font('Helvetica')
        .text(`❌ Errors: ${errors}`, 70, yPos);
      doc.fillColor('#f59e0b').fontSize(12)
        .text(`⚠️ Warnings: ${warnings}`, 220, yPos);
      doc.fillColor('#8b5cf6').fontSize(12)
        .text(`🔒 Security: ${security}`, 370, yPos);
      yPos += 20;
      doc.fillColor('#06b6d4').fontSize(12)
        .text(`⚡ Performance: ${performance}`, 70, yPos);
      yPos += 30;

      // Top Issues
      if (issues.length > 0) {
        doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold')
          .text('Top Issues:', 50, yPos);
        yPos += 20;

        const topIssues = issues.slice(0, 10);
        topIssues.forEach(issue => {
          if (yPos > 700) {
            doc.addPage();
            yPos = 50;
          }
          const color = issue.type === 'error' ? '#ef4444' :
            issue.type === 'security' ? '#8b5cf6' :
            issue.type === 'performance' ? '#06b6d4' : '#f59e0b';

          doc.fillColor(color).fontSize(10).font('Helvetica-Bold')
            .text(`[${issue.type?.toUpperCase()}] Line ${issue.line}: `, 70, yPos, { continued: true });
          doc.fillColor('#334155').font('Helvetica')
            .text(issue.message, { width: 450 });
          yPos += 20;
        });
      }

      // Recommendations
      if (review.recommendations && review.recommendations.length > 0) {
        if (yPos > 650) { doc.addPage(); yPos = 50; }
        yPos += 15;
        doc.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold')
          .text('💡 Recommendations', 50, yPos);
        yPos += 25;

        review.recommendations.forEach(rec => {
          if (yPos > 700) { doc.addPage(); yPos = 50; }
          doc.fillColor('#334155').fontSize(10).font('Helvetica')
            .text(`• ${rec}`, 70, yPos, { width: 470 });
          yPos += 20;
        });
      }

      // Footer
      doc.fillColor('#94a3b8').fontSize(9).font('Helvetica')
        .text('Generated by AI Code Reviewer | ' + new Date().toISOString(),
          50, doc.page.height - 40, { align: 'center' });

      doc.end();

      stream.on('finish', () => resolve({ filePath, filename }));
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
};

const getScoreColor = (score) => {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  if (score >= 40) return '#f97316';
  return '#ef4444';
};

module.exports = { generatePDFReport };
