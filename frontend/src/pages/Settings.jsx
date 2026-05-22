import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RiSettings4Line, RiLockLine, RiDeleteBinLine, RiSaveLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const Settings = () => {
  const { user, updateUser, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [preferences, setPreferences] = useState({
    editorTheme: user?.preferences?.editorTheme || 'vs-dark',
    fontSize: user?.preferences?.fontSize || 14,
    language: user?.preferences?.language || 'javascript',
    notifications: user?.preferences?.notifications ?? true
  })

  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })
  const [showPasswords, setShowPasswords] = useState(false)
  const [savingPrefs, setSavingPrefs] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const handleSavePreferences = async () => {
    setSavingPrefs(true)
    try {
      const { data } = await api.put('/users/preferences', preferences)
      updateUser(data.user)
      toast.success('Preferences saved!')
    } catch { toast.error('Failed to save preferences') }
    finally { setSavingPrefs(false) }
  }

  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.new) { toast.error('Fill in all password fields'); return }
    if (passwords.new !== passwords.confirm) { toast.error('New passwords do not match'); return }
    if (passwords.new.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setSavingPassword(true)
    try {
      await api.put('/users/password', { currentPassword: passwords.current, newPassword: passwords.new })
      setPasswords({ current: '', new: '', confirm: '' })
      toast.success('Password changed successfully!')
    } catch (error) { toast.error(error.message || 'Failed to change password') }
    finally { setSavingPassword(false) }
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm('Are you sure? This will permanently delete your account and all data. This cannot be undone.')
    if (!confirmed) return
    try {
      await api.delete('/users/account')
      await logout()
      navigate('/')
      toast.success('Account deleted')
    } catch { toast.error('Failed to delete account') }
  }

  return (
    <AppLayout title="Settings">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Appearance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <RiSettings4Line className="text-cyan-400" /> Appearance
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/3">
              <div>
                <p className="text-white text-sm font-medium">App Theme</p>
                <p className="text-dark-400 text-xs">Switch between dark and light mode</p>
              </div>
              <button
                onClick={toggleTheme}
                className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-cyan-500' : 'bg-dark-600'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>

            <div>
              <label className="block text-sm text-dark-300 mb-2">Editor Theme</label>
              <select
                value={preferences.editorTheme}
                onChange={e => setPreferences(p => ({ ...p, editorTheme: e.target.value }))}
                className="input-field py-2 text-sm"
              >
                <option value="vs-dark">Dark (VS Code)</option>
                <option value="light">Light</option>
                <option value="hc-black">High Contrast</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-dark-300 mb-2">Editor Font Size: {preferences.fontSize}px</label>
              <input
                type="range"
                min={12}
                max={20}
                value={preferences.fontSize}
                onChange={e => setPreferences(p => ({ ...p, fontSize: Number(e.target.value) }))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm text-dark-300 mb-2">Default Language</label>
              <select
                value={preferences.language}
                onChange={e => setPreferences(p => ({ ...p, language: e.target.value }))}
                className="input-field py-2 text-sm"
              >
                {['javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 'go', 'rust'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-white/3">
              <div>
                <p className="text-white text-sm font-medium">Notifications</p>
                <p className="text-dark-400 text-xs">Receive review completion notifications</p>
              </div>
              <button
                onClick={() => setPreferences(p => ({ ...p, notifications: !p.notifications }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${preferences.notifications ? 'bg-cyan-500' : 'bg-dark-600'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${preferences.notifications ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>

            <button onClick={handleSavePreferences} disabled={savingPrefs} className="btn-primary flex items-center gap-2 text-sm py-2.5">
              <RiSaveLine size={16} /> {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </motion.div>

        {/* Security */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <RiLockLine className="text-purple-400" /> Security
          </h3>
          <div className="space-y-3">
            {[
              { key: 'current', label: 'Current Password', placeholder: '••••••••' },
              { key: 'new', label: 'New Password', placeholder: '••••••••' },
              { key: 'confirm', label: 'Confirm New Password', placeholder: '••••••••' }
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm text-dark-300 mb-1">{label}</label>
                <div className="relative">
                  <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" size={16} />
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={passwords[key]}
                    onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="input-field pl-9 pr-9 py-2 text-sm"
                  />
                  {key === 'current' && (
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white"
                    >
                      {showPasswords ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button onClick={handleChangePassword} disabled={savingPassword} className="btn-primary flex items-center gap-2 text-sm py-2.5">
              <RiLockLine size={16} /> {savingPassword ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card border border-red-500/20">
          <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
            <RiDeleteBinLine /> Danger Zone
          </h3>
          <p className="text-dark-400 text-sm mb-4">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <button onClick={handleDeleteAccount} className="btn-danger flex items-center gap-2 text-sm py-2.5">
            <RiDeleteBinLine size={16} /> Delete Account
          </button>
        </motion.div>
      </div>
    </AppLayout>
  )
}

export default Settings
