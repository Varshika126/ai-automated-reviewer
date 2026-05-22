import React from 'react'
import { motion } from 'framer-motion'
import { RiNotification3Line, RiMoonLine, RiSunLine, RiSearchLine } from 'react-icons/ri'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Header = ({ title }) => {
  const { toggleTheme, isDark } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-30 bg-dark-950/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          {title && (
            <motion.h1
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold text-white"
            >
              {title}
            </motion.h1>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-dark-400 text-sm hover:border-white/20 transition-colors cursor-pointer"
            onClick={() => navigate('/history')}>
            <RiSearchLine size={16} />
            <span>Search reviews...</span>
            <kbd className="ml-2 px-1.5 py-0.5 bg-white/10 rounded text-xs">⌘K</kbd>
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-dark-400 hover:text-white hover:border-white/20 transition-all"
          >
            {isDark ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl bg-white/5 border border-white/10 text-dark-400 hover:text-white hover:border-white/20 transition-all">
            <RiNotification3Line size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-500 rounded-full" />
          </button>

          {/* Avatar */}
          <button
            onClick={() => navigate('/profile')}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm font-bold text-white hover:scale-105 transition-transform"
          >
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
