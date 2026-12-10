import { useState } from 'react'
import { createTask, toggleTask, countRemaining } from './lib/todo'
import './App.css'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  const remaining = countRemaining(tasks)

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title)
      setTasks((prev) => [...prev, task])
      setTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="app">
      <h1>Việc cần làm</h1>

      <form className="add-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="task-title">Tên công việc</label>
        <div className="add-row">
          <input
            id="task-title"
            name="title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (error) setError('')
            }}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'task-title-error' : undefined}
            autoComplete="off"
            placeholder="Ví dụ: Nộp báo cáo"
          />
          <button type="submit">Thêm</button>
        </div>
        {error ? (
          <p className="error" id="task-title-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      <p className="count" aria-live="polite">
        Còn {remaining} việc
      </p>

      {tasks.length === 0 ? (
        <p className="empty">Chưa có việc nào.</p>
      ) : (
        <ul className="list">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <label className="row">
                <input
                  type="checkbox"
                  aria-label={task.title}
                  checked={task.done}
                  onChange={() => setTasks((prev) => toggleTask(prev, task.id))}
                />
                <span className="title">{task.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}