import { useEffect, useState } from 'react'
import {
  createTask,
  toggleTask,
  countRemaining,
  filterTasks,
  removeTask,
  loadTasks,
  saveTasks,
  FILTERS,
} from './lib/todo'
import './App.css'

const FILTER_LABELS = {
  all: 'Tất cả',
  active: 'Chưa xong',
  done: 'Đã xong',
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const remaining = countRemaining(tasks)
  const visible = filterTasks(tasks, filter)

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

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

      <div className="filters" role="group" aria-label="Lọc công việc">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {FILTER_LABELS[value]}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <p className="empty">Chưa có việc nào.</p>
      ) : visible.length === 0 ? (
        <p className="empty">Không có việc nào khớp bộ lọc.</p>
      ) : (
        <ul className="list">
          {visible.map((task) => (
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
              <button
                type="button"
                className="delete"
                onClick={() => setTasks((prev) => removeTask(prev, task.id))}
              >
                Xóa
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}