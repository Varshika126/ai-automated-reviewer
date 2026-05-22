// Get score color based on value
export const getScoreColor = (score) => {
  if (score >= 80) return '#22c55e'
  if (score >= 60) return '#f59e0b'
  if (score >= 40) return '#f97316'
  return '#ef4444'
}

export const getScoreLabel = (score) => {
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Good'
  if (score >= 70) return 'Fair'
  if (score >= 60) return 'Needs Work'
  if (score >= 40) return 'Poor'
  return 'Critical'
}

export const getScoreGrade = (score) => {
  if (score >= 90) return 'A+'
  if (score >= 80) return 'A'
  if (score >= 70) return 'B'
  if (score >= 60) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}

// Get issue type color
export const getIssueColor = (type) => {
  const colors = {
    error: '#ef4444',
    warning: '#f59e0b',
    security: '#8b5cf6',
    performance: '#06b6d4',
    info: '#3b82f6',
    style: '#22c55e'
  }
  return colors[type] || '#94a3b8'
}

export const getIssueBgClass = (type) => {
  const classes = {
    error: 'issue-error',
    warning: 'issue-warning',
    security: 'issue-security',
    performance: 'issue-performance',
    info: 'issue-info',
    style: 'issue-style'
  }
  return `issue-card ${classes[type] || 'issue-info'}`
}

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  })
}

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

// Language display names
export const LANGUAGE_NAMES = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  php: 'PHP',
  go: 'Go',
  rust: 'Rust',
  html: 'HTML',
  css: 'CSS'
}

export const LANGUAGE_ICONS = {
  javascript: '🟨',
  typescript: '🔷',
  python: '🐍',
  java: '☕',
  c: '⚙️',
  cpp: '⚙️',
  csharp: '💜',
  php: '🐘',
  go: '🐹',
  rust: '🦀',
  html: '🌐',
  css: '🎨'
}

// Sample code snippets for demo
export const SAMPLE_CODE = {
  javascript: `// Sample JavaScript with various issues
function calculateTotal(items) {
  var total = 0
  var discount = 0.1
  
  for (var i = 0; i < items.length; i++) {
    for (var j = 0; j < items[i].prices.length; j++) {
      total = total + items[i].prices[j]
    }
  }
  
  // TODO: Apply discount properly
  var finalTotal = total - (total * discount)
  
  if (finalTotal = 0) {
    console.log("Total is zero!")
  }
  
  var unusedVar = "this is never used"
  
  // Hardcoded secret
  var apiKey = "sk-1234567890abcdef"
  
  eval("console.log('dangerous')")
  
  return finalTotal
}`,
  python: `# Sample Python with issues
import os
import sys

def calculate_fibonacci(n):
    # Bad recursive implementation - no memoization
    if n <= 1:
        return n
    return calculate_fibonacci(n-1) + calculate_fibonacci(n-2)

def read_user_data(user_input):
    # SQL injection vulnerability
    query = "SELECT * FROM users WHERE name = '" + user_input + "'"
    
    # Hardcoded password
    password = "admin123"
    
    # Unused variable
    unused_data = []
    
    return query

class DataProcessor:
    def process(self, data):
        result = []
        # Nested loops - O(n^3)
        for i in data:
            for j in data:
                for k in data:
                    result.append(i * j * k)
        return result

# TODO: Add error handling
def divide(a, b):
    return a / b  # No zero division check`,
  typescript: `// TypeScript sample with issues
interface User {
  id: number;
  name: string;
  email: string;
}

function processUsers(users: any[]) {
  var result = []
  
  for (let i = 0; i < users.length; i++) {
    // Nested loop
    for (let j = 0; j < users.length; j++) {
      if (users[i].id == users[j].id) {
        result.push(users[i])
      }
    }
  }
  
  // innerHTML XSS vulnerability
  document.getElementById('output')!.innerHTML = JSON.stringify(result)
  
  return result
}

// Magic numbers
const MAX_RETRIES = 3
function retry(fn: Function) {
  let attempts = 0
  while (true) {
    try {
      return fn()
    } catch(e) {
      // Empty catch block
    }
    attempts++
    if (attempts > 5000) break
  }
}`
}

export const truncateText = (text, maxLength = 100) => {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}
