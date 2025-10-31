import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:7070/notes'

function App() {
  const [notes, setNotes] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Загрузка заметок
  const fetchNotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(API_URL)
      if (!response.ok) {
        throw new Error('Ошибка загрузки данных')
      }
      const data = await response.json()
      setNotes(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Первоначальная загрузка
  useEffect(() => {
    fetchNotes()
  }, [])

  // Добавление заметки
  const addNote = async () => {
    if (!inputValue.trim()) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: 0,
          content: inputValue.trim()
        })
      })

      if (!response.ok) {
        throw new Error('Ошибка добавления заметки')
      }

      setInputValue('')
      await fetchNotes() // Обновляем список
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Удаление заметки
  const deleteNote = async (id) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Ошибка удаления заметки')
      }

      await fetchNotes() // Обновляем список
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Обработчик отправки формы
  const handleSubmit = (e) => {
    e.preventDefault()
    addNote()
  }

  return (
    <div className="app">
      <div className="notes-header">
        <h2>Notes</h2>
        <button 
          className="refresh-btn"
          onClick={fetchNotes}
          disabled={loading}
        >
          ↻
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="note-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Введите заметку..."
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={loading || !inputValue.trim()}
        >
          Добавить
        </button>
      </form>

      {loading && <div className="loading">Загрузка...</div>}

      <div className="notes-list">
        {notes.map(note => (
          <div key={note.id} className="note-card">
            <div className="note-content">
              {note.content}
            </div>
            <button 
              className="delete-btn"
              onClick={() => deleteNote(note.id)}
              disabled={loading}
            >
              ×
            </button>
          </div>
        ))}
        
        {notes.length === 0 && !loading && (
          <div className="no-notes">Заметок пока нет</div>
        )}
      </div>
    </div>
  )
}

export default App