import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/auth'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const res = await axios.post(`${API_BASE}/signin`, { email, password })
      localStorage.setItem('taskhive_token', res.data.token)
      setMessage('Signed in successfully')
      navigate('/tasks')
    } catch (e) {
      setMessage('Invalid credentials')
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <h1>Sign In</h1>
      <form onSubmit={handleSubmit} className="add" style={{ flexDirection: 'column', gap: 12 }}>
        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="button" type="submit">Sign In</button>
      </form>
      {message && <div className="message">{message}</div>}
      <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
    </div>
  )
}


