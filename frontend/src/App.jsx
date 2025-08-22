import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_BASE = 'http://localhost:5000/tasks'

function getAuthHeaders() {
  const token = localStorage.getItem('taskhive_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function App() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [newText, setNewText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [filter, setFilter] = useState('all') // all | completed | pending
  const [search, setSearch] = useState('')
  const [theme, setTheme] = useState(() => localStorage.getItem('taskhive_theme') || 'dark')

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('taskhive_theme', theme)
  }, [theme])

  async function fetchTasks() {
    try {
      setLoading(true)
      const res = await axios.get(API_BASE, { headers: getAuthHeaders() })
      setTasks(res.data)
      setMessage({ type: '', text: '' })
    } catch (e) {
      if (e?.response?.status === 401) {
        showMessage('error', 'Please sign in')
      } else {
        showMessage('error', 'Failed to load tasks')
      }
    } finally {
      setLoading(false)
    }
  }

  function showMessage(type, text) {
    setMessage({ type, text })
    if (text) {
      setTimeout(() => setMessage({ type: '', text: '' }), 2000)
    }
  }

  async function addTask() {
    const text = newText.trim()
    if (!text) return
    try {
      const res = await axios.post(API_BASE, { text }, { headers: getAuthHeaders() })
      setTasks([res.data, ...tasks])
      setNewText('')
      showMessage('success', 'Task added')
    } catch (e) {
      showMessage('error', 'Failed to add task')
    }
  }

  function startEdit(task) {
    setEditingId(task._id)
    setEditingText(task.text)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditingText('')
  }

  async function saveEdit(id) {
    const text = editingText.trim()
    if (!text) return
    try {
      const res = await axios.put(`${API_BASE}/${id}`, { text }, { headers: getAuthHeaders() })
      setTasks(tasks.map(t => t._id === id ? res.data : t))
      cancelEdit()
      showMessage('success', 'Task updated')
    } catch (e) {
      showMessage('error', 'Failed to update task')
    }
  }

  async function toggleComplete(task) {
    try {
      const res = await axios.put(`${API_BASE}/${task._id}`, { completed: !task.completed }, { headers: getAuthHeaders() })
      setTasks(tasks.map(t => t._id === task._id ? res.data : t))
      showMessage('success', res.data.completed ? 'Marked completed' : 'Marked pending')
    } catch (e) {
      showMessage('error', 'Failed to toggle task')
    }
  }

  async function deleteTask(id) {
    try {
      const confirmed = window.confirm('Delete this task?')
      if (!confirmed) return
      await axios.delete(`${API_BASE}/${id}`, { headers: getAuthHeaders() })
      setTasks(tasks.filter(t => t._id !== id))
      showMessage('success', 'Task deleted')
    } catch (e) {
      showMessage('error', 'Failed to delete task')
    }
  }

  function handleKeyDown(e, action) {
    if (e.key === 'Enter') action()
  }

  const visibleTasks = tasks
    .filter(t => {
      if (filter === 'completed') return t.completed
      if (filter === 'pending') return !t.completed
      return true
    })
    .filter(t => t.text.toLowerCase().includes(search.toLowerCase()))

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

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8, gap: 8 }}>
        <button className="button small secondary" onClick={() => { localStorage.removeItem('taskhive_token'); showMessage('success', 'Signed out'); setTasks([]); navigate('/'); }}>Logout</button>
      </div>

      <section className="add">
        <input
          className="input"
          placeholder="Add a new task..."
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, addTask)}
        />
        <button className="button" onClick={addTask}>Add</button>
      </section>

      <section className="toolbar">
        <div className="filters">
          <button
            className={`button small ${filter === 'all' ? 'active' : 'secondary'}`}
            onClick={() => setFilter('all')}
          >All</button>
          <button
            className={`button small ${filter === 'completed' ? 'active' : 'secondary'}`}
            onClick={() => setFilter('completed')}
          >Completed</button>
          <button
            className={`button small ${filter === 'pending' ? 'active' : 'secondary'}`}
            onClick={() => setFilter('pending')}
          >Pending</button>
        </div>
        <input
          className="input search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      {message.text && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <ul className="list">
          {visibleTasks.map(task => (
            <li key={task._id} className={`item ${task.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleComplete(task)}
              />

              {editingId === task._id ? (
                <>
                  <input
                    className="editInput"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, () => saveEdit(task._id))}
                    autoFocus
                  />
                  <button className="button small" onClick={() => saveEdit(task._id)}>Save</button>
                  <button className="button small secondary" onClick={cancelEdit}>Cancel</button>
                </>
              ) : (
                <>
                  <span className="text" onDoubleClick={() => startEdit(task)}>
                    {task.text}
                  </span>
                  <button className="button small" onClick={() => startEdit(task)}>Edit</button>
                </>
              )}

              <button className="button small danger" onClick={() => deleteTask(task._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
      </div>
  )
}

export default App
