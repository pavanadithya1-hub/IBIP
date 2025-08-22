import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

export default function Home() {
  const [theme, setTheme] = useState(() => localStorage.getItem('taskhive_theme') || 'dark')
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('taskhive_theme', theme)
  }, [theme])

  return (
    <div className="container">
      <header className="header">
        <h1>TaskHive</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="button small secondary" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </header>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
        <p style={{ color: '#94a3b8', margin: 0, fontSize: 18 }}>Organize your tasks smartly with a clean, fast experience.</p>
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <Link to="/signin" className="button secondary">Sign In</Link>
          <Link to="/signup" className="button">Create Account</Link>
        </div>
      </div>
    </div>
  )
}


