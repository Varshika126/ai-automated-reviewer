import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiArrowLeftLine, RiHome2Line } from 'react-icons/ri'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-dark-950 cyber-grid-bg flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center relative z-10"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-9xl font-black gradient-text mb-4"
        >
          404
        </motion.div>

        <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-dark-400 text-lg mb-8 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex items-center justify-center gap-4">
          <button onClick={() => window.history.back()} className="btn-secondary flex items-center gap-2">
            <RiArrowLeftLine size={18} /> Go Back
          </button>
          <Link to="/dashboard" className="btn-primary flex items-center gap-2">
            <RiHome2Line size={18} /> Dashboard
          </Link>
        </div>

        <div className="mt-12 font-mono text-dark-600 text-sm">
          <p>{'// Error: Route not found'}</p>
          <p>{'// Status: 404'}</p>
          <p className="text-cyan-600">{'// Suggestion: Navigate to /dashboard'}</p>
        </div>
      </motion.div>
    </div>
  )
}

export default NotFound
