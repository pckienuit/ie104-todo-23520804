import { useEffect, useRef, useState } from 'react'
import {
  createTask,
  toggleTask,
  countRemaining,
  filterTasks,
  removeTask,
  loadTasks,
  saveTasks,
  STORAGE_KEY,
  FILTERS,
} from './lib/todo'
import './App.css'

const FILTER_LABELS = {
  all: 'Tất cả',
  active: 'Chưa xong',
  done: 'Đã xong',
}

const CONFLICT_MESSAGE =
  'Tab khác vừa thay đổi danh sách nên thay đổi ở tab này chưa được lưu. Tải lại trang để nhận bản mới nhất.'
const UNREADABLE_MESSAGE =
  'Không đọc lại được localStorage để kiểm tra xung đột nên thay đổi chưa được lưu. Hãy kiểm tra quyền lưu dữ liệu của trình duyệt rồi tải lại trang.'

function loadNotice({ state, dropped }) {
  if (state === 'corrupt') {
    const droppedPart = dropped > 0 ? ` (bỏ qua ${dropped} mục không đọc được)` : ''
    return `Dữ liệu đã lưu bị hỏng${droppedPart}. Bản gốc trong localStorage khóa "todos" vẫn giữ nguyên và không bị ghi đè; thay đổi mới trong tab này sẽ không được lưu. Hãy sao lưu hoặc xóa khóa đó trong DevTools > Application > Local Storage rồi tải lại trang.`
  }
  if (state === 'inaccessible') {
    return 'Không đọc được localStorage của trình duyệt. Bản gốc có thể vẫn còn và không bị ghi đè; thay đổi mới trong tab này sẽ không được lưu. Hãy kiểm tra chế độ riêng tư hoặc quyền lưu dữ liệu của trình duyệt rồi tải lại trang.'
  }
  return ''
}

export default function App() {
  const [loaded] = useState(loadTasks)
  const [tasks, setTasks] = useState(loaded.tasks)
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [storageNotice, setStorageNotice] = useState(() => loadNotice(loaded))

  const lastRaw = useRef(loaded.raw)
  const readOnly = useRef(loaded.state === 'corrupt' || loaded.state === 'inaccessible')
  const hasUnsaved = useRef(false)
  const wantsFocus = useRef(false)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  const remaining = countRemaining(tasks)
  const visible = filterTasks(tasks, filter)

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY) return
      if (hasUnsaved.current) {
        setStorageNotice(CONFLICT_MESSAGE)
        return
      }
      const next = loadTasks()
      readOnly.current = next.state === 'corrupt' || next.state === 'inaccessible'
      lastRaw.current = next.raw
      setTasks(next.tasks)
      setStorageNotice(loadNotice(next))
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    if (!wantsFocus.current) return
    wantsFocus.current = false
    const nextRow = listRef.current?.querySelector('input[type="checkbox"]')
    if (nextRow) nextRow.focus()
    else inputRef.current?.focus()
  })

  function commit(next) {
    setTasks(next)
    if (readOnly.current) return

    let current
    try {
      current = localStorage.getItem(STORAGE_KEY)
    } catch {
      hasUnsaved.current = true
      setStorageNotice(UNREADABLE_MESSAGE)
      return
    }
    if (current !== lastRaw.current) {
      hasUnsaved.current = true
      setStorageNotice(CONFLICT_MESSAGE)
      return
    }

    const saved = saveTasks(next)
    if (saved.ok) {
      lastRaw.current = saved.raw
      hasUnsaved.current = false
      setStorageNotice('')
    } else {
      hasUnsaved.current = true
      setStorageNotice(saved.error)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title)
      commit([...tasks, task])
      setTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleToggle(task) {
    const leavesView = filter === 'active' ? !task.done : task.done
    if (filter !== 'all' && leavesView) wantsFocus.current = true
    commit(toggleTask(tasks, task.id))
  }

  function handleDelete(id) {
    wantsFocus.current = true
    commit(removeTask(tasks, id))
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
            ref={inputRef}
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

      {storageNotice ? (
        <p className="storage-warning" role="alert">
          {storageNotice}
        </p>
      ) : null}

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
        <ul className="list" ref={listRef}>
          {visible.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <label className="row">
                <input
                  type="checkbox"
                  aria-label={task.title}
                  checked={task.done}
                  onChange={() => handleToggle(task)}
                />
                <span className="title">{task.title}</span>
              </label>
              <button type="button" className="delete" onClick={() => handleDelete(task.id)}>
                Xóa
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}