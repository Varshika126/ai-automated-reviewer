import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { getScoreColor, getScoreLabel, getScoreGrade } from '../../utils/helpers'

const ScoreRing = ({ score, size = 80, strokeWidth = 6, label }) => {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = getScoreColor(score)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-white">{score}</span>
        </div>
      </div>
      {label && <span className="text-xs text-dark-400 text-center">{label}</span>}
    </div>
  )
}

const ScoreCard = ({ scores }) => {
  if (!scores) return null

  const scoreItems = [
    { key: 'quality', label: 'Quality' },
    { key: 'security', label: 'Security' },
    { key: 'performance', label: 'Performance' },
    { key: 'maintainability', label: 'Maintainability' },
    { key: 'readability', label: 'Readability' }
  ]

  const overall = scores.overall || 0
  const grade = getScoreGrade(overall)
  const label = getScoreLabel(overall)
  const color = getScoreColor(overall)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <span className="text-2xl">📊</span> Score Analysis
      </h3>

      {/* Overall Score */}
      <div className="flex items-center gap-6 mb-8 p-4 rounded-xl bg-white/5 border border-white/5">
        <ScoreRing score={overall} size={100} strokeWidth={8} />
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-4xl font-black" style={{ color }}>{grade}</span>
            <div>
              <p className="text-white font-bold text-lg">{overall}/100</p>
              <p className="text-sm" style={{ color }}>{label}</p>
            </div>
          </div>
          <p className="text-dark-400 text-sm">Overall Code Quality Score</p>
        </div>
      </div>

      {/* Individual Scores */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {scoreItems.map(({ key, label }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 + 0.5 }}
            className="flex flex-col items-center p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors"
          >
            <ScoreRing score={scores[key] || 0} size={64} strokeWidth={5} label={label} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export default ScoreCard
