import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RiUserLine, RiMailLine, RiEditLine, RiSaveLine, RiShieldLine } from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { formatDate, getScoreColor } from '../utils/helpers'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ username: '', bio: '' })
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({ username: user.username || '', bio: user.bio || '' })
    }
    api.get('/users/profile')
      .then(({ data }) => setStats(data.stats))
      .catch(console.error)
  }, [user])

  const handleSave = async () => {
    setLoading(true)
    try {
      const { data } = await api.put('/users/profile', form)
      updateUser(data.user)
      setEditing(false)
      toast.success('Profile updated!')
    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const avatarColors = ['from-cyan-500 to-blue-600', 'from-purple-500 to-pink-600', 'from-green-500 to-teal-600', 'from-orange-500 to-red-600']
  const avatarColor = avatarColors[user?.username?.charCodeAt(0) % avatarColors.length] || avatarColors[0]

  return (
    <AppLayout title="Profile">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-start gap-6 flex-wrap">
            {/* Avatar */}
            <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-4xl font-black text-white shadow-lg flex-shrink-0`}>
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>

            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-dark-400 mb-1">Username</label>
                    <input
                      value={form.username}
                      onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                      className="input-field py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-dark-400 mb-1">Bio</label>
                    <textarea
                      value={form.bio}
                      onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                      rows={3}
                      maxLength={200}
                      className="input-field py-2 text-sm resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleSave} disabled={loading} className="btn-primary py-2 px-4 text-sm flex items-center gap-2">
                      <RiSaveLine size={16} /> {loading ? 'Saving...' : 'Save'}
                    </button>
                    <button onClick={() => setEditing(false)} className="btn-secondary py-2 px-4 text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-2xl font-black text-white">{user?.username}</h2>
                    <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded-full border border-cyan-500/30">
                      {user?.role}
                    </span>
                  </div>
                  <p className="text-dark-400 text-sm flex items-center gap-1 mb-2">
                    <RiMailLine size={14} /> {user?.email}
                  </p>
                  {user?.bio && <p className="text-dark-300 text-sm mb-3">{user.bio}</p>}
                  <p className="text-dark-500 text-xs">Member since {formatDate(user?.createdAt)}</p>
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-3 flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <RiEditLine size={16} /> Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          {[
            { label: 'Total Reviews', value: stats?.totalReviews || 0, icon: '📊' },
            { label: 'Avg Score', value: `${stats?.avgScore || 0}%`, icon: '🏆' },
            { label: 'Issues Found', value: stats?.totalIssues || 0, icon: '🔍' }
          ].map(({ label, value, icon }) => (
            <div key={label} className="card text-center">
              <div className="text-2xl mb-2">{icon}</div>
              <p className="text-2xl font-black text-white">{value}</p>
              <p className="text-dark-400 text-xs">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* Preferences summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <RiShieldLine className="text-cyan-400" /> Account Info
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Theme', value: user?.preferences?.theme || 'dark' },
              { label: 'Editor Theme', value: user?.preferences?.editorTheme || 'vs-dark' },
              { label: 'Font Size', value: `${user?.preferences?.fontSize || 14}px` },
              { label: 'Default Language', value: user?.preferences?.language || 'javascript' }
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-white/3">
                <span className="text-dark-400">{label}</span>
                <span className="text-white font-medium capitalize">{value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  )
}

export default Profile
