import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import AppLayout from '../components/layout/AppLayout'
import api from '../utils/api'
import { LANGUAGE_NAMES, LANGUAGE_ICONS, getScoreColor } from '../utils/helpers'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler)

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } },
    tooltip: {
      backgroundColor: '#1e293b',
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8'
    }
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' } },
    y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' } }
  }
}

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/reviews/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <AppLayout title="Analytics">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />)}
        </div>
      </AppLayout>
    )
  }

  if (!analytics) return <AppLayout title="Analytics"><div className="text-center py-20 text-dark-400">No data available</div></AppLayout>

  // Score trend chart
  const scoreTrendData = {
    labels: analytics.recentScores?.slice(-15).map((_, i) => `Review ${i + 1}`) || [],
    datasets: [{
      label: 'Overall Score',
      data: analytics.recentScores?.slice(-15).map(r => r.score) || [],
      borderColor: '#00d4ff',
      backgroundColor: 'rgba(0, 212, 255, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#00d4ff',
      pointRadius: 4
    }]
  }

  // Language distribution
  const langColors = ['#00d4ff', '#7c3aed', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#f97316']
  const languageData = {
    labels: analytics.languageStats?.map(l => LANGUAGE_NAMES[l._id] || l._id) || [],
    datasets: [{
      data: analytics.languageStats?.map(l => l.count) || [],
      backgroundColor: langColors,
      borderColor: langColors.map(c => c + '80'),
      borderWidth: 2
    }]
  }

  // Issue types
  const issueTypeData = {
    labels: analytics.issueStats?.map(i => i._id) || [],
    datasets: [{
      label: 'Issues',
      data: analytics.issueStats?.map(i => i.count) || [],
      backgroundColor: ['rgba(239,68,68,0.7)', 'rgba(245,158,11,0.7)', 'rgba(139,92,246,0.7)', 'rgba(6,182,212,0.7)', 'rgba(59,130,246,0.7)', 'rgba(34,197,94,0.7)'],
      borderRadius: 6
    }]
  }

  const statCards = [
    { label: 'Total Reviews', value: analytics.totalReviews || 0, icon: '📊', color: 'from-cyan-500 to-blue-600' },
    { label: 'Average Score', value: `${analytics.avgScore || 0}%`, icon: '🏆', color: 'from-purple-500 to-pink-600' },
    { label: 'Languages Used', value: analytics.languageStats?.length || 0, icon: '💻', color: 'from-green-500 to-teal-600' },
    { label: 'Total Issues', value: analytics.issueStats?.reduce((s, i) => s + i.count, 0) || 0, icon: '🔍', color: 'from-orange-500 to-red-600' }
  ]

  return (
    <AppLayout title="Analytics">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map(({ label, value, icon, color }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg mb-3`}>
              {icon}
            </div>
            <p className="text-2xl font-black text-white">{value}</p>
            <p className="text-dark-400 text-sm">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Score Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h3 className="text-lg font-bold text-white mb-4">📈 Score Trend</h3>
          {analytics.recentScores?.length > 0 ? (
            <div style={{ height: 250 }}>
              <Line data={scoreTrendData} options={{ ...chartDefaults }} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-dark-400">
              No score data yet
            </div>
          )}
        </motion.div>

        {/* Language Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <h3 className="text-lg font-bold text-white mb-4">🌐 Language Distribution</h3>
          {analytics.languageStats?.length > 0 ? (
            <div style={{ height: 250 }}>
              <Doughnut
                data={languageData}
                options={{
                  ...chartDefaults,
                  scales: undefined,
                  cutout: '65%',
                  plugins: {
                    ...chartDefaults.plugins,
                    legend: { position: 'right', labels: { color: '#94a3b8', padding: 12, font: { size: 12 } } }
                  }
                }}
              />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-dark-400">
              No language data yet
            </div>
          )}
        </motion.div>
      </div>

      {/* Issue Types */}
      {analytics.issueStats?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <h3 className="text-lg font-bold text-white mb-4">🔍 Issue Types Breakdown</h3>
          <div style={{ height: 250 }}>
            <Bar
              data={issueTypeData}
              options={{
                ...chartDefaults,
                plugins: { ...chartDefaults.plugins, legend: { display: false } }
              }}
            />
          </div>
        </motion.div>
      )}

      {/* Language stats table */}
      {analytics.languageStats?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card mt-6"
        >
          <h3 className="text-lg font-bold text-white mb-4">📋 Language Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left py-2 text-dark-400 font-medium">Language</th>
                  <th className="text-right py-2 text-dark-400 font-medium">Reviews</th>
                  <th className="text-right py-2 text-dark-400 font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {analytics.languageStats.map(({ _id: lang, count }) => {
                  const pct = Math.round((count / (analytics.totalReviews || 1)) * 100)
                  return (
                    <tr key={lang} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                      <td className="py-3">
                        <span className="mr-2">{LANGUAGE_ICONS[lang] || '📄'}</span>
                        <span className="text-white">{LANGUAGE_NAMES[lang] || lang}</span>
                      </td>
                      <td className="text-right text-dark-300">{count}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-dark-400 w-8">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </AppLayout>
  )
}

export default Analytics
