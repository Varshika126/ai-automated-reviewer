import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RiDownloadLine, RiDeleteBinLine, RiFileList3Line, RiCalendarLine } from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { formatDateTime, formatFileSize, getScoreColor, LANGUAGE_NAMES } from '../utils/helpers'

const Reports = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/reports')
      .then(({ data }) => setReports(data.reports || []))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async (report) => {
    const toastId = toast.loading('Downloading...')
    try {
      const response = await api.get(`/reports/download/${report._id}`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `report-${report._id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Downloaded!', { id: toastId })
    } catch { toast.error('Download failed', { id: toastId }) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this report?')) return
    try {
      await api.delete(`/reports/${id}`)
      setReports(prev => prev.filter(r => r._id !== id))
      toast.success('Report deleted')
    } catch { toast.error('Failed to delete') }
  }

  return (
    <AppLayout title="Reports">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-40 bg-white/5 rounded-2xl animate-pulse" />)}
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20 card">
          <RiFileList3Line className="text-dark-600 mx-auto mb-4" size={48} />
          <p className="text-dark-400 text-lg mb-2">No reports yet</p>
          <p className="text-dark-500 text-sm">Generate reports from your code reviews</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report, i) => (
            <motion.div
              key={report._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card group hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center text-lg flex-shrink-0">
                  📄
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{report.title}</p>
                  {report.review && (
                    <p className="text-dark-400 text-xs">
                      {LANGUAGE_NAMES[report.review.language]} •
                      Score: <span style={{ color: getScoreColor(report.review.scores?.overall || 0) }}>
                        {report.review.scores?.overall || 0}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-dark-500 mb-4">
                <RiCalendarLine size={12} />
                {formatDateTime(report.createdAt)}
                {report.fileSize > 0 && (
                  <span className="ml-auto">{formatFileSize(report.fileSize)}</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(report)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 text-sm transition-colors"
                >
                  <RiDownloadLine size={16} /> Download PDF
                </button>
                <button
                  onClick={() => handleDelete(report._id)}
                  className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <RiDeleteBinLine size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AppLayout>
  )
}

export default Reports
