import React from 'react'
import { motion } from 'framer-motion'
import { RiCodeLine, RiGitBranchLine, RiRepeatLine, RiFileCodeLine, RiFunctionLine, RiAlignLeft } from 'react-icons/ri'

const MetricItem = ({ icon: Icon, label, value, unit = '', color = 'text-cyan-400', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay }}
    className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors"
  >
    <div className={`p-2 rounded-lg bg-current/10 ${color}`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-xs text-dark-400">{label}</p>
      <p className="text-white font-bold">
        {value}
        {unit && <span className="text-dark-400 text-xs ml-1">{unit}</span>}
      </p>
    </div>
  </motion.div>
)

const getComplexityLabel = (complexity) => {
  if (complexity <= 5) return { label: 'Simple', color: 'text-green-400' }
  if (complexity <= 10) return { label: 'Moderate', color: 'text-yellow-400' }
  if (complexity <= 20) return { label: 'Complex', color: 'text-orange-400' }
  return { label: 'Very Complex', color: 'text-red-400' }
}

const MetricsPanel = ({ metrics }) => {
  if (!metrics) return null

  const complexityInfo = getComplexityLabel(metrics.cyclomaticComplexity || 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="card"
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">📈</span> Code Metrics
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <MetricItem
          icon={RiCodeLine}
          label="Lines of Code"
          value={metrics.linesOfCode || 0}
          color="text-cyan-400"
          delay={0.1}
        />
        <MetricItem
          icon={RiGitBranchLine}
          label="Cyclomatic Complexity"
          value={metrics.cyclomaticComplexity || 0}
          color={complexityInfo.color}
          delay={0.15}
        />
        <MetricItem
          icon={RiFileCodeLine}
          label="Maintainability"
          value={metrics.maintainabilityIndex || 0}
          unit="/100"
          color="text-purple-400"
          delay={0.2}
        />
        <MetricItem
          icon={RiRepeatLine}
          label="Duplicate Lines"
          value={metrics.duplicateLines || 0}
          color={metrics.duplicateLines > 5 ? 'text-orange-400' : 'text-green-400'}
          delay={0.25}
        />
        <MetricItem
          icon={RiAlignLeft}
          label="Comment Ratio"
          value={metrics.commentRatio || 0}
          unit="%"
          color={metrics.commentRatio < 10 ? 'text-yellow-400' : 'text-green-400'}
          delay={0.3}
        />
        <MetricItem
          icon={RiFunctionLine}
          label="Functions"
          value={metrics.functionCount || 0}
          color="text-blue-400"
          delay={0.35}
        />
      </div>

      {/* Complexity indicator */}
      <div className="mt-4 p-3 rounded-xl bg-white/3 border border-white/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-dark-400">Complexity Level</span>
          <span className={`text-xs font-bold ${complexityInfo.color}`}>{complexityInfo.label}</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, (metrics.cyclomaticComplexity || 0) * 5)}%` }}
            transition={{ duration: 1, delay: 0.5 }}
            className={`h-full rounded-full ${
              metrics.cyclomaticComplexity <= 5 ? 'bg-green-500' :
              metrics.cyclomaticComplexity <= 10 ? 'bg-yellow-500' :
              metrics.cyclomaticComplexity <= 20 ? 'bg-orange-500' : 'bg-red-500'
            }`}
          />
        </div>
      </div>
    </motion.div>
  )
}

export default MetricsPanel
