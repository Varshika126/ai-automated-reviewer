import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiErrorWarningLine, RiShieldLine, RiSpeedLine, RiInformationLine,
  RiBrushLine, RiBugLine, RiFilterLine, RiArrowDownSLine, RiArrowUpSLine
} from 'react-icons/ri'
import { getIssueBgClass } from '../../utils/helpers'

const ISSUE_ICONS = {
  error: RiBugLine,
  warning: RiErrorWarningLine,
  security: RiShieldLine,
  performance: RiSpeedLine,
  info: RiInformationLine,
  style: RiBrushLine
}

const ISSUE_COLORS = {
  error: 'text-red-400',
  warning: 'text-yellow-400',
  security: 'text-purple-400',
  performance: 'text-cyan-400',
  info: 'text-blue-400',
  style: 'text-green-400'
}

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }

const IssueItem = ({ issue, index }) => {
  const [expanded, setExpanded] = useState(false)
  const Icon = ISSUE_ICONS[issue.type] || RiInformationLine
  const colorClass = ISSUE_COLORS[issue.type] || 'text-dark-400'

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={getIssueBgClass(issue.type)}
    >
      <div
        className="flex items-start gap-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <Icon className={`${colorClass} flex-shrink-0 mt-0.5`} size={18} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-current/10 ${colorClass}`}>
              {issue.type}
            </span>
            {issue.severity && (
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                issue.severity === 'critical' ? 'border-red-500/50 text-red-400 bg-red-500/10' :
                issue.severity === 'high' ? 'border-orange-500/50 text-orange-400 bg-orange-500/10' :
                issue.severity === 'medium' ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/10' :
                'border-green-500/50 text-green-400 bg-green-500/10'
              }`}>
                {issue.severity}
              </span>
            )}
            {issue.line > 0 && (
              <span className="text-xs text-dark-400 font-mono">Line {issue.line}</span>
            )}
            {issue.rule && (
              <span className="text-xs text-dark-500 font-mono">[{issue.rule}]</span>
            )}
          </div>
          <p className="text-sm text-white/90 mt-1 leading-relaxed">{issue.message}</p>
        </div>
        <button className="text-dark-400 hover:text-white transition-colors flex-shrink-0">
          {expanded ? <RiArrowUpSLine size={16} /> : <RiArrowDownSLine size={16} />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && issue.suggestion && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-white/10">
              <p className="text-xs text-dark-400 mb-1 font-medium">💡 Suggestion:</p>
              <p className="text-sm text-dark-200">{issue.suggestion}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const IssuesList = ({ issues = [] }) => {
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('severity')

  const counts = useMemo(() => ({
    all: issues.length,
    error: issues.filter(i => i.type === 'error').length,
    warning: issues.filter(i => i.type === 'warning').length,
    security: issues.filter(i => i.type === 'security').length,
    performance: issues.filter(i => i.type === 'performance').length,
    style: issues.filter(i => i.type === 'style').length,
    info: issues.filter(i => i.type === 'info').length
  }), [issues])

  const filteredIssues = useMemo(() => {
    let filtered = filter === 'all' ? issues : issues.filter(i => i.type === filter)
    if (sortBy === 'severity') {
      filtered = [...filtered].sort((a, b) =>
        (SEVERITY_ORDER[a.severity] || 3) - (SEVERITY_ORDER[b.severity] || 3)
      )
    } else if (sortBy === 'line') {
      filtered = [...filtered].sort((a, b) => (a.line || 0) - (b.line || 0))
    }
    return filtered
  }, [issues, filter, sortBy])

  const filterButtons = [
    { key: 'all', label: 'All', color: 'text-white' },
    { key: 'error', label: 'Errors', color: 'text-red-400' },
    { key: 'warning', label: 'Warnings', color: 'text-yellow-400' },
    { key: 'security', label: 'Security', color: 'text-purple-400' },
    { key: 'performance', label: 'Performance', color: 'text-cyan-400' },
    { key: 'style', label: 'Style', color: 'text-green-400' }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="text-2xl">🔍</span>
          Issues Found
          <span className="ml-2 px-2 py-0.5 bg-white/10 rounded-full text-sm text-dark-300">
            {issues.length}
          </span>
        </h3>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-dark-300 focus:outline-none"
        >
          <option value="severity">Sort by Severity</option>
          <option value="line">Sort by Line</option>
          <option value="type">Sort by Type</option>
        </select>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {filterButtons.map(({ key, label, color }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === key
                ? 'bg-white/10 border border-white/20 text-white'
                : 'text-dark-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className={color}>{label}</span>
            {counts[key] > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-white/10 rounded-full text-dark-300">
                {counts[key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Issues list */}
      {filteredIssues.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-dark-400">No {filter === 'all' ? '' : filter} issues found</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filteredIssues.map((issue, i) => (
            <IssueItem key={i} issue={issue} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  )
}

export default IssuesList
