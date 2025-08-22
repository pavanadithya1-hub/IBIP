import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_BASE = 'http://localhost:5000/auth'

export default function SignUp() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const res = await axios.post(`${API_BASE}/signup`, { name, email, password })
      localStorage.setItem('taskhive_token', res.data.token)
      setMessage('Account created')
      navigate('/tasks')
    } catch (e) {
      setMessage('Failed to sign up')
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <h1>Create your TaskHive account</h1>
      <form onSubmit={handleSubmit} className="add" style={{ flexDirection: 'column', gap: 12 }}>
        <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="button" type="submit">Create Account</button>
      </form>
      {message && <div className="message">{message}</div>}
      <p>Already have an account? <Link to="/signin">Sign In</Link></p>
    </div>
  )
}


