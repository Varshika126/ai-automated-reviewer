import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RiSearchLine, RiFilterLine, RiDeleteBinLine, RiEyeLine,
  RiBookmarkLine, RiBookmarkFill, RiCodeSSlashLine, RiCalendarLine
} from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { timeAgo, getScoreColor, getScoreGrade, LANGUAGE_ICONS, LANGUAGE_NAMES } from '../utils/helpers'

const History = () => {
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [languageFilter, setLanguageFilter] = useState('')
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({})
  const [deleting, setDeleting] = useState(null)

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 12 })
      if (search) params.append('search', search)
      if (languageFilter) params.append('language', languageFilter)
      if (bookmarkedOnly) params.append('bookmarked', 'true')

      const { data } = await api.get(`/reviews?${params}`)
      setReviews(data.reviews || [])
      setPagination(data.pagination || {})
    } catch (error) {
      toast.error('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchReviews() }, [page, languageFilter, bookmarkedOnly])
  useEffect(() => {
    const timer = setTimeout(fetchReviews, 400)
    return () => clearTimeout(timer)
  }, [search])

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return
    setDeleting(id)
    try {
      await api.delete(`/reviews/${id}`)
      setReviews(prev => prev.filter(r => r._id !== id))
      toast.success('Review deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  const handleBookmark = async (review) => {
    try {
      await api.put(`/reviews/${review._id}`, { isBookmarked: !review.isBookmarked })
      setReviews(prev => prev.map(r => r._id === review._id ? { ...r, isBookmarked: !r.isBookmarked } : r))
    } catch { toast.error('Failed to update bookmark') }
  }

  const languages = ['javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp', 'php', 'go', 'rust', 'html', 'css']

  return (
    <AppLayout title="Review History">
      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center gap-3 mb-6"
      >
        <div className="relative flex-1 min-w-64">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search reviews..."
            className="input-field pl-10 py-2.5"
          />
        </div>

        <select
          value={languageFilter}
          onChange={e => setLanguageFilter(e.target.value)}
          className="input-field w-auto py-2.5"
        >
          <option value="">All Languages</option>
          {languages.map(l => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
        </select>

        <button
          onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm ${
            bookmarkedOnly ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' : 'bg-white/5 border-white/10 text-dark-400 hover:text-white'
          }`}
        >
          {bookmarkedOnly ? <RiBookmarkFill size={16} /> : <RiBookmarkLine size={16} />}
          Bookmarked
        </button>
      </motion.div>

      {/* Reviews grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20 card">
          <RiCodeSSlashLine className="text-dark-600 mx-auto mb-4" size={48} />
          <p className="text-dark-400 text-lg mb-2">No reviews found</p>
          <p className="text-dark-500 text-sm mb-6">
            {search || languageFilter || bookmarkedOnly ? 'Try adjusting your filters' : 'Start by reviewing some code'}
          </p>
          <button onClick={() => navigate('/workspace')} className="btn-primary">
            New Review
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((review, i) => {
              const score = review.scores?.overall || 0
              const grade = getScoreGrade(score)
              const color = getScoreColor(score)

              return (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card group hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/workspace/${review._id}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{LANGUAGE_ICONS[review.language] || '📄'}</span>
                      <div>
                        <p className="text-white font-medium text-sm line-clamp-1">{review.title}</p>
                        <p className="text-dark-400 text-xs">{LANGUAGE_NAMES[review.language]}</p>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black" style={{ color }}>{grade}</div>
                      <div className="text-xs text-dark-500">{score}/100</div>
                    </div>
                  </div>

                  {/* Score bars */}
                  <div className="space-y-1.5 mb-3">
                    {[
                      { label: 'Quality', value: review.scores?.quality || 0 },
                      { label: 'Security', value: review.scores?.security || 0 },
                      { label: 'Performance', value: review.scores?.performance || 0 }
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center gap-2">
                        <span className="text-xs text-dark-500 w-20">{label}</span>
                        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${value}%`, backgroundColor: getScoreColor(value) }}
                          />
                        </div>
                        <span className="text-xs text-dark-400 w-8 text-right">{value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1 text-xs text-dark-500">
                      <RiCalendarLine size={12} />
                      {timeAgo(review.createdAt)}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        (review.issues?.length || 0) === 0 ? 'bg-green-500/20 text-green-400' :
                        (review.issues?.length || 0) < 5 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {review.issues?.length || 0} issues
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => navigate(`/workspace/${review._id}`)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 text-xs transition-colors"
                    >
                      <RiEyeLine size={14} /> View
                    </button>
                    <button
                      onClick={() => handleBookmark(review)}
                      className={`p-1.5 rounded-lg transition-colors ${review.isBookmarked ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/5 text-dark-400 hover:text-white'}`}
                    >
                      {review.isBookmarked ? <RiBookmarkFill size={14} /> : <RiBookmarkLine size={14} />}
                    </button>
                    <button
                      onClick={() => handleDelete(review._id)}
                      disabled={deleting === review._id}
                      className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <RiDeleteBinLine size={14} />
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-dark-400 text-sm">
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </AppLayout>
  )
}

export default History
