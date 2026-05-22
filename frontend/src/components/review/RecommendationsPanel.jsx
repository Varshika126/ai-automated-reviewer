import React from 'react'
import { motion } from 'framer-motion'
import { RiLightbulbLine, RiCheckLine } from 'react-icons/ri'

const RecommendationsPanel = ({ recommendations = [], summary = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="card"
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">💡</span> AI Recommendations
      </h3>

      {summary && (
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 mb-4">
          <p className="text-sm text-cyan-200 leading-relaxed">{summary}</p>
        </div>
      )}

      <div className="space-y-3">
        {recommendations.map((rec, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 + 0.4 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors group"
          >
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-cyan-500/30 transition-colors">
              <RiLightbulbLine className="text-cyan-400" size={14} />
            </div>
            <p className="text-sm text-dark-200 leading-relaxed">{rec}</p>
          </motion.div>
        ))}
      </div>

      {recommendations.length === 0 && (
        <div className="text-center py-8">
          <RiCheckLine className="text-green-400 mx-auto mb-2" size={32} />
          <p className="text-dark-400 text-sm">No recommendations - great code!</p>
        </div>
      )}
    </motion.div>
  )
}

export default RecommendationsPanel
