import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RiCodeSSlashLine, RiFileList3Line, RiBarChartLine, RiShieldCheckLine,
  RiArrowRightLine, RiAddLine, RiTrophyLine, RiFireLine, RiTimeLine
} from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { timeAgo, getScoreColor, LANGUAGE_ICONS, LANGUAGE_NAMES } from '../utils/helpers'

const StatCard = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="card group hover:-translate-y-1 transition-all duration-300"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg`}>
        <Icon className="text-white" size={22} />
      </div>
    </div>
    <p className="text-3xl font-black text-white mb-1">{value}</p>
    <p className="text-dark-400 text-sm">{label}</p>
  </motion.div>
)

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reviewsRes, analyticsRes] = await Promise.all([
          api.get('/reviews?limit=5'),
          api.get('/reviews/analytics')
        ])
        setReviews(reviewsRes.data.reviews || [])
        setAnalytics(analyticsRes.data.analytics)
      } catch (error) {
        console.error('Dashboard fetch error:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const stats = [
    { icon: RiCodeSSlashLine, label: 'Total Reviews', value: analytics?.totalReviews || 0, color: 'from-cyan-500 to-blue-600' },
    { icon: RiTrophyLine, label: 'Average Score', value: `${analytics?.avgScore || 0}%`, color: 'from-purple-500 to-pink-600' },
    { icon: RiShieldCheckLine, label: 'Issues Found', value: analytics?.issueStats?.reduce((s, i) => s + i.count, 0) || 0, color: 'from-orange-500 to-red-600' },
    { icon: RiBarChartLine, label: 'Languages Used', value: analytics?.languageStats?.length || 0, color: 'from-green-500 to-teal-600' }
  ]

  return (
    <AppLayout title="Dashboard">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500/10 via-blue-600/10 to-purple-600/10 border border-white/10 p-6 mb-6"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-black text-white mb-1">
              Welcome back, <span className="gradient-text">{user?.username}</span> 👋
            </h2>
            <p className="text-dark-400">Ready to review some code? Let's catch those bugs!</p>
          </div>
          <button
            onClick={() => navigate('/workspace')}
            className="btn-primary flex items-center gap-2"
          >
            <RiAddLine size={18} />
            New Review
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} delay={i * 0.1} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Reviews */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <RiTimeLine className="text-cyan-400" />
                Recent Reviews
              </h3>
              <Link to="/history" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                View all <RiArrowRightLine size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-12">
                <RiCodeSSlashLine className="text-dark-600 mx-auto mb-3" size={40} />
                <p className="text-dark-400 mb-4">No reviews yet</p>
                <button onClick={() => navigate('/workspace')} className="btn-primary text-sm">
                  Start Your First Review
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((review, i) => (
                  <motion.div
                    key={review._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 + 0.5 }}
                    onClick={() => navigate(`/workspace/${review._id}`)}
                    className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/5 cursor-pointer transition-all group"
                  >
                    <div className="text-2xl">{LANGUAGE_ICONS[review.language] || '📄'}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{review.title}</p>
                      <p className="text-dark-400 text-xs">{LANGUAGE_NAMES[review.language]} • {timeAgo(review.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold" style={{ color: getScoreColor(review.scores?.overall || 0) }}>
                          {review.scores?.overall || 0}
                        </p>
                        <p className="text-xs text-dark-500">score</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        review.issues?.length === 0 ? 'bg-green-500/20 text-green-400' :
                        review.issues?.length < 5 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {review.issues?.length || 0} issues
                      </span>
                      <RiArrowRightLine className="text-dark-600 group-hover:text-white transition-colors" size={16} />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Quick Actions + Language Stats */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <RiFireLine className="text-orange-400" />
              Quick Actions
            </h3>
            <div className="space-y-2">
              {[
                { label: 'New Code Review', icon: RiCodeSSlashLine, path: '/workspace', color: 'text-cyan-400' },
                { label: 'View Reports', icon: RiFileList3Line, path: '/reports', color: 'text-purple-400' },
                { label: 'Analytics', icon: RiBarChartLine, path: '/analytics', color: 'text-green-400' }
              ].map(({ label, icon: Icon, path, color }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all text-left group"
                >
                  <Icon className={color} size={18} />
                  <span className="text-sm text-dark-300 group-hover:text-white transition-colors">{label}</span>
                  <RiArrowRightLine className="ml-auto text-dark-600 group-hover:text-white transition-colors" size={14} />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Language Stats */}
          {analytics?.languageStats?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card"
            >
              <h3 className="text-lg font-bold text-white mb-4">Languages Used</h3>
              <div className="space-y-2">
                {analytics.languageStats.slice(0, 5).map(({ _id: lang, count }) => {
                  const total = analytics.totalReviews || 1
                  const pct = Math.round((count / total) * 100)
                  return (
                    <div key={lang}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-dark-300">{LANGUAGE_ICONS[lang]} {LANGUAGE_NAMES[lang] || lang}</span>
                        <span className="text-dark-400">{count}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 1, delay: 0.7 }}
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

export default Dashboard
