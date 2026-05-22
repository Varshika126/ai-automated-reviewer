import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RiRobot2Line, RiShieldCheckLine, RiSpeedLine, RiCodeSSlashLine,
  RiArrowRightLine, RiGithubLine, RiStarLine, RiCheckLine,
  RiBarChartLine, RiFileList3Line, RiBrainLine
} from 'react-icons/ri'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: RiBrainLine, title: 'AI-Powered Analysis', desc: 'Advanced local AI engine analyzes your code for bugs, security issues, and performance bottlenecks', color: 'from-cyan-500 to-blue-600' },
  { icon: RiShieldCheckLine, title: 'Security Scanning', desc: 'Detect XSS vulnerabilities, SQL injection, hardcoded secrets, and OWASP Top 10 issues', color: 'from-purple-500 to-pink-600' },
  { icon: RiSpeedLine, title: 'Performance Insights', desc: 'Identify nested loops, memory leaks, blocking operations, and algorithmic inefficiencies', color: 'from-orange-500 to-red-600' },
  { icon: RiCodeSSlashLine, title: 'Multi-Language Support', desc: 'Supports JavaScript, TypeScript, Python, Java, C++, Go, Rust, PHP, and more', color: 'from-green-500 to-teal-600' },
  { icon: RiBarChartLine, title: 'Detailed Analytics', desc: 'Track your code quality over time with beautiful charts and comprehensive reports', color: 'from-yellow-500 to-orange-600' },
  { icon: RiFileList3Line, title: 'PDF Reports', desc: 'Generate professional downloadable PDF reports to share with your team', color: 'from-blue-500 to-indigo-600' }
]

const stats = [
  { value: '15+', label: 'Issue Types Detected' },
  { value: '12', label: 'Languages Supported' },
  { value: '100%', label: 'Local & Private' },
  { value: '∞', label: 'Reviews Available' }
]

const TypewriterText = ({ texts }) => {
  const [currentText, setCurrentText] = useState('')
  const [textIndex, setTextIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => {
      const current = texts[textIndex]
      if (!isDeleting) {
        setCurrentText(current.substring(0, charIndex + 1))
        if (charIndex + 1 === current.length) {
          setTimeout(() => setIsDeleting(true), 2000)
        } else {
          setCharIndex(c => c + 1)
        }
      } else {
        setCurrentText(current.substring(0, charIndex - 1))
        if (charIndex === 0) {
          setIsDeleting(false)
          setTextIndex(i => (i + 1) % texts.length)
        } else {
          setCharIndex(c => c - 1)
        }
      }
    }, isDeleting ? 50 : 100)
    return () => clearTimeout(timeout)
  }, [charIndex, isDeleting, textIndex, texts])

  return (
    <span className="gradient-text typing-cursor">{currentText}</span>
  )
}

const Landing = () => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  return (
    <div className="min-h-screen bg-dark-950 cyber-grid-bg overflow-x-hidden">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-3/4 left-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-neon-blue">
            <RiRobot2Line className="text-white text-xl" />
          </div>
          <div>
            <span className="font-bold text-white text-lg">AI Code Reviewer</span>
            <span className="ml-2 text-xs px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full border border-cyan-500/30">v1.0</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-24 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm mb-8">
            <RiRobot2Line size={16} />
            <span>Powered by Local AI Engine — No API Keys Required</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Review Code with
            <br />
            <TypewriterText texts={['AI Intelligence', 'Zero Effort', 'Instant Results', 'Deep Analysis']} />
          </h1>

          <p className="text-xl text-dark-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Automatically detect bugs, security vulnerabilities, performance issues, and get
            AI-powered fix suggestions — all running locally without any paid APIs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Start Reviewing Free
              <RiArrowRightLine size={20} />
            </Link>
            <Link to="/login" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              <RiGithubLine size={20} />
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mt-20"
        >
          {stats.map(({ value, label }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="p-4 rounded-2xl bg-white/3 border border-white/5 hover:border-cyan-500/20 transition-colors"
            >
              <div className="text-3xl font-black gradient-text">{value}</div>
              <div className="text-sm text-dark-400 mt-1">{label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black text-white mb-4">
              Everything You Need to Write
              <span className="gradient-text"> Better Code</span>
            </h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">
              A complete code review platform with AI-powered analysis, beautiful reports, and real-time feedback
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card group hover:border-white/10 hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="text-white text-xl" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center p-12 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-white/10"
        >
          <h2 className="text-4xl font-black text-white mb-4">
            Ready to Write <span className="gradient-text">Better Code?</span>
          </h2>
          <p className="text-dark-300 text-lg mb-8">
            Join developers who use AI Code Reviewer to catch bugs before they reach production.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Get Started Free
              <RiArrowRightLine size={20} />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-dark-400">
            {['No credit card required', 'No API keys needed', '100% local & private'].map((item, i) => (
              <div key={i} className="flex items-center gap-1">
                <RiCheckLine className="text-green-400" size={16} />
                {item}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8 text-center text-dark-500 text-sm">
        <p>© 2024 AI Code Reviewer. Built with React, Node.js, and MongoDB.</p>
      </footer>
    </div>
  )
}

export default Landing
