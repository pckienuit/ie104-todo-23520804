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
const BLOCKED_MESSAGE =
  'Chưa thực hiện được thao tác vì dữ liệu trong localStorage khóa "todos" đang bị hỏng hoặc không đọc được, nên tab này tạm chỉ đọc. Hãy kiểm tra quyền lưu dữ liệu của trình duyệt hoặc sao lưu, xóa khóa đó trong DevTools > Application > Local Storage rồi tải lại trang.'

const READ_ONLY_STATES = ['corrupt', 'duplicate', 'inaccessible']

function isReadOnly(state) {
  return READ_ONLY_STATES.includes(state)
}

function isLocalStorageEvent(event) {
  if (!event.storageArea) return true
  try {
    return event.storageArea === localStorage
  } catch {
    return true
  }
}

function loadNotice({ state, dropped }) {
  if (state === 'corrupt') {
    const droppedPart = dropped > 0 ? ` (bỏ qua ${dropped} mục không đọc được)` : ''
    return `Dữ liệu đã lưu bị hỏng${droppedPart}. Bản gốc trong localStorage khóa "todos" vẫn giữ nguyên và không bị ghi đè; thay đổi mới trong tab này sẽ không được lưu. Hãy sao lưu hoặc xóa khóa đó trong DevTools > Application > Local Storage rồi tải lại trang.`
  }
  if (state === 'duplicate') {
    return 'Dữ liệu đã lưu có hai việc trùng mã nhận diện nên không xác định được thao tác đang nhắm hàng nào. Bản gốc trong localStorage khóa "todos" vẫn giữ nguyên và không bị ghi đè; tab này tạm chỉ đọc. Hãy sửa hoặc xóa khóa đó trong DevTools > Application > Local Storage rồi tải lại trang.'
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

  // raw và tasks của cùng một snapshot nằm chung một ref: preflight so sánh
  // đúng raw đã sinh ra danh sách dùng cho phép biến đổi.
  const snapshot = useRef({ raw: loaded.raw, tasks: loaded.tasks })
  const readOnly = useRef(isReadOnly(loaded.state))
  const hasUnsaved = useRef(false)
  const wantsFocus = useRef(false)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  const remaining = countRemaining(tasks)
  const visible = filterTasks(tasks, filter)

  useEffect(() => {
    function handleStorage(event) {
      // sessionStorage của iframe cùng origin có thể phát sự kiện trùng khóa
      // "todos" hoặc key null; không được thay cảnh báo chưa lưu của localStorage.
      if (!isLocalStorageEvent(event)) return
      // key === null là localStorage.clear() ở tab khác: cũng làm đổi khóa "todos".
      if (event.key !== STORAGE_KEY && event.key !== null) return
      if (hasUnsaved.current) {
        setStorageNotice(CONFLICT_MESSAGE)
        return
      }
      const next = loadTasks()
      readOnly.current = isReadOnly(next.state)
      snapshot.current = { raw: next.raw, tasks: next.tasks }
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

  function commit(update) {
    if (readOnly.current) {
      setStorageNotice(BLOCKED_MESSAGE)
      return false
    }

    const next = update(snapshot.current.tasks)
    setTasks(next)
    snapshot.current.tasks = next

    let current
    try {
      current = localStorage.getItem(STORAGE_KEY)
    } catch {
      hasUnsaved.current = true
      setStorageNotice(UNREADABLE_MESSAGE)
      return true
    }
    if (current !== snapshot.current.raw) {
      hasUnsaved.current = true
      setStorageNotice(CONFLICT_MESSAGE)
      return true
    }

    const saved = saveTasks(next)
    if (saved.ok) {
      snapshot.current.raw = saved.raw
      hasUnsaved.current = false
      setStorageNotice('')
    } else {
      hasUnsaved.current = true
      setStorageNotice(saved.error)
    }
    return true
  }

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title)
      // Bị chặn thì giữ nguyên nội dung ô nhập để người dùng không mất bản nháp.
      if (!commit((list) => [...list, task])) return
      setTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleToggle(task, done) {
    // Dùng trạng thái checkbox yêu cầu thay vì đảo trạng thái trong snapshot:
    // DOM cũ có thể lệch một nhịp so với listener storage.
    const leavesView = filter === 'active' ? done : !done
    if (filter !== 'all' && leavesView) wantsFocus.current = true
    commit((list) => toggleTask(list, task.id, done))
  }

  function handleDelete(id) {
    wantsFocus.current = true
    commit((list) => removeTask(list, id))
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
                  onChange={(event) => handleToggle(task, event.target.checked)}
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