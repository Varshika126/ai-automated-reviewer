import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiRobot2Line, RiArrowRightLine } from 'react-icons/ri'
import ScoreCard from '../components/review/ScoreCard'
import IssuesList from '../components/review/IssuesList'
import MetricsPanel from '../components/review/MetricsPanel'
import RecommendationsPanel from '../components/review/RecommendationsPanel'
import api from '../utils/api'
import { LANGUAGE_NAMES, formatDateTime } from '../utils/helpers'

const SharedReview = () => {
  const { token } = useParams()
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get(`/reviews/shared/${token}`)
      .then(({ data }) => setReview(data.review))
      .catch(() => setError('Review not found or no longer shared'))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center text-center p-4">
        <div>
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-2">Review Not Found</h2>
          <p className="text-dark-400 mb-6">{error}</p>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 cyber-grid-bg">
      {/* Header */}
      <header className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <RiRobot2Line className="text-white" size={16} />
          </div>
          <span className="font-bold text-white">AI Code Reviewer</span>
        </Link>
        <Link to="/register" className="btn-primary text-sm py-2 px-4 flex items-center gap-1">
          Try Free <RiArrowRightLine size={14} />
        </Link>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Review info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-white mb-1">{review.title}</h1>
              <p className="text-dark-400 text-sm">
                {LANGUAGE_NAMES[review.language]} •
                Reviewed by <span className="text-cyan-400">{review.user?.username}</span> •
                {formatDateTime(review.createdAt)}
              </p>
            </div>
            <div className="px-3 py-1.5 bg-green-500/20 text-green-400 text-sm rounded-full border border-green-500/30">
              🔗 Shared Review
            </div>
          </div>
        </motion.div>

        <ScoreCard scores={review.scores} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <MetricsPanel metrics={review.metrics} />
          <RecommendationsPanel recommendations={review.recommendations} summary={review.summary} />
        </div>
        <IssuesList issues={review.issues} />
      </main>
    </div>
  )
}

export default SharedReview
