import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Editor from '@monaco-editor/react'
import { useDropzone } from 'react-dropzone'
import {
  RiPlayLine, RiUploadLine, RiDownloadLine, RiShareLine, RiBookmarkLine,
  RiBookmarkFill, RiFullscreenLine, RiCodeSSlashLine, RiLoader4Line,
  RiFileLine, RiCloseLine, RiCheckLine, RiRobot2Line
} from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import ScoreCard from '../components/review/ScoreCard'
import IssuesList from '../components/review/IssuesList'
import MetricsPanel from '../components/review/MetricsPanel'
import RecommendationsPanel from '../components/review/RecommendationsPanel'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { SAMPLE_CODE, LANGUAGE_NAMES } from '../utils/helpers'

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' }
]

const EDITOR_THEMES = [
  { value: 'vs-dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'hc-black', label: 'High Contrast' }
]

const AnalyzingOverlay = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="absolute inset-0 bg-dark-950/90 backdrop-blur-sm flex items-center justify-center z-20 rounded-2xl"
  >
    <div className="text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full mx-auto mb-4"
      />
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <p className="text-cyan-400 font-bold text-lg mb-1">AI Analyzing Code</p>
        <p className="text-dark-400 text-sm">Detecting issues, security vulnerabilities...</p>
      </motion.div>
      <div className="flex justify-center gap-1 mt-4">
        {[0, 1, 2, 3, 4].map(i => (
          <motion.div
            key={i}
            animate={{ height: [4, 20, 4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            className="w-1 bg-cyan-500 rounded-full"
          />
        ))}
      </div>
    </div>
  </motion.div>
)

const Workspace = () => {
  const { reviewId } = useParams()
  const navigate = useNavigate()
  const [code, setCode] = useState(SAMPLE_CODE.javascript)
  const [language, setLanguage] = useState('javascript')
  const [title, setTitle] = useState('')
  const [editorTheme, setEditorTheme] = useState('vs-dark')
  const [fontSize, setFontSize] = useState(14)
  const [analyzing, setAnalyzing] = useState(false)
  const [review, setReview] = useState(null)
  const [activeTab, setActiveTab] = useState('editor')
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [showOptimized, setShowOptimized] = useState(false)
  const editorRef = useRef(null)

  // Load existing review
  useEffect(() => {
    if (reviewId) {
      api.get(`/reviews/${reviewId}`)
        .then(({ data }) => {
          setReview(data.review)
          setCode(data.review.originalCode)
          setLanguage(data.review.language)
          setTitle(data.review.title)
          setIsBookmarked(data.review.isBookmarked)
          setActiveTab('results')
        })
        .catch(() => toast.error('Review not found'))
    }
  }, [reviewId])

  // Auto-save draft
  useEffect(() => {
    const timer = setTimeout(() => {
      if (code && !reviewId) {
        localStorage.setItem('draft_code', code)
        localStorage.setItem('draft_language', language)
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [code, language, reviewId])

  // Load draft
  useEffect(() => {
    if (!reviewId) {
      const draft = localStorage.getItem('draft_code')
      const draftLang = localStorage.getItem('draft_language')
      if (draft) { setCode(draft); setLanguage(draftLang || 'javascript') }
    }
  }, [reviewId])

  const handleAnalyze = async () => {
    if (!code.trim()) { toast.error('Please enter some code to analyze'); return }
    setAnalyzing(true)
    setActiveTab('results')
    try {
      const { data } = await api.post('/reviews', {
        code,
        language,
        title: title || `${LANGUAGE_NAMES[language]} Review`
      })
      setReview(data.review)
      setIsBookmarked(data.review.isBookmarked)
      localStorage.removeItem('draft_code')
      toast.success('Analysis complete!')
      navigate(`/workspace/${data.review._id}`, { replace: true })
    } catch (error) {
      toast.error(error.message || 'Analysis failed')
      setActiveTab('editor')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleBookmark = async () => {
    if (!review) return
    try {
      await api.put(`/reviews/${review._id}`, { isBookmarked: !isBookmarked })
      setIsBookmarked(!isBookmarked)
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Bookmarked!')
    } catch { toast.error('Failed to update bookmark') }
  }

  const handleShare = async () => {
    if (!review) return
    try {
      const { data } = await api.put(`/reviews/${review._id}`, { isPublic: true })
      const shareUrl = `${window.location.origin}/shared/${data.review.shareToken}`
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Share link copied to clipboard!')
    } catch { toast.error('Failed to create share link') }
  }

  const handleGenerateReport = async () => {
    if (!review) return
    const toastId = toast.loading('Generating PDF report...')
    try {
      const { data } = await api.post(`/reports/generate/${review._id}`)
      const response = await api.get(`/reports/download/${data.report.id}`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `review-report-${review._id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report downloaded!', { id: toastId })
    } catch { toast.error('Failed to generate report', { id: toastId }) }
  }

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    const toastId = toast.loading('Uploading file...')
    try {
      const { data } = await api.post('/reviews/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (data.reviews?.length > 0) {
        const r = data.reviews[0]
        setReview(r)
        setCode(r.originalCode)
        setLanguage(r.language)
        setTitle(r.title)
        setActiveTab('results')
        navigate(`/workspace/${r._id}`, { replace: true })
        toast.success(`Analyzed ${data.count} file(s)!`, { id: toastId })
      }
    } catch { toast.error('Upload failed', { id: toastId }) }
  }, [navigate])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', '.cs', '.php', '.go', '.rs', '.html', '.css'],
      'application/zip': ['.zip']
    },
    maxFiles: 1,
    noClick: true
  })

  const loadSample = () => {
    const sample = SAMPLE_CODE[language] || SAMPLE_CODE.javascript
    setCode(sample)
    toast.success('Sample code loaded!')
  }

  return (
    <AppLayout title="Code Review Workspace">
      <div className="flex flex-col gap-4 h-full" {...getRootProps()}>
        <input {...getInputProps()} />

        {/* Drag overlay */}
        <AnimatePresence>
          {isDragActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-cyan-500/10 border-2 border-dashed border-cyan-500 z-50 flex items-center justify-center"
            >
              <div className="text-center">
                <RiUploadLine className="text-cyan-400 mx-auto mb-3" size={48} />
                <p className="text-cyan-400 text-xl font-bold">Drop your file here</p>
                <p className="text-dark-400">Supports .js, .ts, .py, .java, .zip and more</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 p-4 bg-dark-900/60 backdrop-blur-sm border border-white/5 rounded-2xl">
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Review title (optional)"
            className="input-field flex-1 min-w-48 py-2 text-sm"
          />

          <select
            value={language}
            onChange={e => { setLanguage(e.target.value); if (!reviewId) setCode(SAMPLE_CODE[e.target.value] || '') }}
            className="input-field w-auto py-2 text-sm"
          >
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>

          <select
            value={editorTheme}
            onChange={e => setEditorTheme(e.target.value)}
            className="input-field w-auto py-2 text-sm hidden md:block"
          >
            {EDITOR_THEMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <div className="flex items-center gap-2">
            <button onClick={loadSample} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
              <RiCodeSSlashLine size={16} /> Sample
            </button>

            <label className="btn-secondary text-sm py-2 px-3 flex items-center gap-1 cursor-pointer">
              <RiUploadLine size={16} /> Upload
              <input type="file" className="hidden" onChange={e => e.target.files?.[0] && onDrop([e.target.files[0]])} />
            </label>

            {review && (
              <>
                <button onClick={handleBookmark} className={`p-2 rounded-xl border transition-all ${isBookmarked ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' : 'bg-white/5 border-white/10 text-dark-400 hover:text-white'}`}>
                  {isBookmarked ? <RiBookmarkFill size={18} /> : <RiBookmarkLine size={18} />}
                </button>
                <button onClick={handleShare} className="p-2 rounded-xl bg-white/5 border border-white/10 text-dark-400 hover:text-white transition-all">
                  <RiShareLine size={18} />
                </button>
                <button onClick={handleGenerateReport} className="p-2 rounded-xl bg-white/5 border border-white/10 text-dark-400 hover:text-white transition-all">
                  <RiDownloadLine size={18} />
                </button>
              </>
            )}

            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary flex items-center gap-2 py-2 px-4"
            >
              {analyzing ? <RiLoader4Line className="animate-spin" size={18} /> : <RiPlayLine size={18} />}
              {analyzing ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {['editor', 'results'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-dark-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab === 'editor' ? '📝 Editor' : '🔍 Results'}
              {tab === 'results' && review && (
                <span className="ml-2 px-1.5 py-0.5 bg-white/10 rounded-full text-xs">
                  {review.issues?.length || 0}
                </span>
              )}
            </button>
          ))}
          {review?.optimizedCode && (
            <button
              onClick={() => setActiveTab('optimized')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'optimized'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'text-dark-400 hover:text-white hover:bg-white/5'
              }`}
            >
              ✨ Optimized
            </button>
          )}
        </div>

        {/* Editor */}
        <AnimatePresence mode="wait">
          {activeTab === 'editor' && (
            <motion.div
              key="editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative rounded-2xl overflow-hidden border border-white/5 bg-dark-900"
              style={{ minHeight: '500px' }}
            >
              {/* Editor header */}
              <div className="flex items-center gap-2 px-4 py-2 bg-dark-800/50 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <span className="text-dark-400 text-xs font-mono ml-2">
                  {title || `untitled.${language === 'javascript' ? 'js' : language === 'typescript' ? 'ts' : language === 'python' ? 'py' : language}`}
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs text-dark-500">{code.split('\n').length} lines</span>
                  <select
                    value={fontSize}
                    onChange={e => setFontSize(Number(e.target.value))}
                    className="text-xs bg-transparent text-dark-400 focus:outline-none"
                  >
                    {[12, 13, 14, 15, 16, 18].map(s => <option key={s} value={s}>{s}px</option>)}
                  </select>
                </div>
              </div>

              <Editor
                height="500px"
                language={language === 'cpp' ? 'cpp' : language === 'csharp' ? 'csharp' : language}
                value={code}
                onChange={val => setCode(val || '')}
                theme={editorTheme}
                onMount={editor => { editorRef.current = editor }}
                options={{
                  fontSize,
                  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                  fontLigatures: true,
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  lineNumbers: 'on',
                  renderLineHighlight: 'all',
                  cursorBlinking: 'smooth',
                  smoothScrolling: true,
                  padding: { top: 16, bottom: 16 },
                  bracketPairColorization: { enabled: true },
                  formatOnPaste: true,
                  automaticLayout: true
                }}
              />

              <AnimatePresence>
                {analyzing && <AnalyzingOverlay />}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'optimized' && review?.optimizedCode && (
            <motion.div
              key="optimized"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative rounded-2xl overflow-hidden border border-green-500/20 bg-dark-900"
            >
              <div className="flex items-center gap-2 px-4 py-2 bg-dark-800/50 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <span className="text-green-400 text-xs font-mono ml-2">✨ AI Optimized Code</span>
                <button
                  onClick={() => { setCode(review.optimizedCode); setActiveTab('editor'); toast.success('Optimized code applied!') }}
                  className="ml-auto text-xs btn-secondary py-1 px-3 flex items-center gap-1"
                >
                  <RiCheckLine size={12} /> Apply
                </button>
              </div>
              <Editor
                height="500px"
                language={language}
                value={review.optimizedCode}
                theme={editorTheme}
                options={{ readOnly: true, fontSize, fontFamily: "'JetBrains Mono', monospace", minimap: { enabled: false }, scrollBeyondLastLine: false, wordWrap: 'on', padding: { top: 16 } }}
              />
            </motion.div>
          )}

          {activeTab === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {!review && !analyzing ? (
                <div className="text-center py-20 card">
                  <RiRobot2Line className="text-dark-600 mx-auto mb-4" size={48} />
                  <p className="text-dark-400 text-lg mb-2">No analysis yet</p>
                  <p className="text-dark-500 text-sm mb-6">Write or paste code in the editor and click Analyze</p>
                  <button onClick={() => setActiveTab('editor')} className="btn-primary">
                    Go to Editor
                  </button>
                </div>
              ) : analyzing ? (
                <div className="card py-20 text-center">
                  <div className="w-16 h-16 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full mx-auto mb-4 animate-spin" />
                  <p className="text-cyan-400 font-bold">Analyzing your code...</p>
                </div>
              ) : review && (
                <div className="space-y-4">
                  <ScoreCard scores={review.scores} />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <MetricsPanel metrics={review.metrics} />
                    <RecommendationsPanel recommendations={review.recommendations} summary={review.summary} />
                  </div>
                  <IssuesList issues={review.issues} />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  )
}

export default Workspace
