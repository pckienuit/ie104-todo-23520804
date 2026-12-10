/**
 * Logic thuần cho danh sách công việc: nhận dữ liệu, trả dữ liệu mới.
 * Không đụng tới DOM, React hay localStorage.
 */

export const TITLE_MIN = 1
export const TITLE_MAX = 100

function newId() {
  const crypto = globalThis.crypto
  const uuid = crypto?.randomUUID?.()
  if (uuid) return uuid
  if (typeof crypto?.getRandomValues !== 'function') {
    throw new Error(
      'Trình duyệt không hỗ trợ tạo mã nhận diện an toàn. Hãy cập nhật trình duyệt lên bản mới hơn rồi thử lại.',
    )
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Tạo công việc mới. Ném lỗi nếu tên sau khi bỏ khoảng trắng không đạt 1-100 ký tự.
 * @param {string} title
 * @returns {{ id: string, title: string, done: boolean }}
 */
export function createTask(title) {
  const clean = String(title ?? '').trim()
  if (clean.length < TITLE_MIN || clean.length > TITLE_MAX) {
    throw new Error('Tên công việc phải từ 1 đến 100 ký tự')
  }
  return { id: newId(), title: clean, done: false }
}

/**
 * Đặt trạng thái hoàn thành của công việc có id tương ứng.
 * Truyền `done` để đặt đúng trạng thái đích; bỏ trống thì đảo trạng thái hiện tại.
 * @param {Array<{ id: string, title: string, done: boolean }>} tasks
 * @param {string} id
 * @param {boolean} [done]
 */
export function toggleTask(tasks, id, done) {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: typeof done === 'boolean' ? done : !task.done } : task,
  )
}

/**
 * Số công việc chưa hoàn thành.
 * @param {Array<{ done: boolean }>} tasks
 */
export function countRemaining(tasks) {
  return tasks.filter((task) => !task.done).length
}

export const FILTERS = ['all', 'active', 'done']

/**
 * Lọc danh sách theo bộ lọc đang chọn. Bộ lọc lạ trả về nguyên danh sách.
 * @param {Array<{ done: boolean }>} tasks
 * @param {'all' | 'active' | 'done'} filter
 */
export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((task) => !task.done)
  if (filter === 'done') return tasks.filter((task) => task.done)
  return tasks
}

/**
 * Bỏ công việc có id tương ứng. Id không tồn tại thì trả lại danh sách y nguyên.
 * @param {Array<{ id: string }>} tasks
 * @param {string} id
 */
export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id)
}

export const STORAGE_KEY = 'todos'

const SAVE_ERROR =
  'Chưa lưu được vào trình duyệt: localStorage bị chặn hoặc hết dung lượng. Thay đổi chỉ còn trong tab này và sẽ mất khi tải lại trang.'

function isStoredTask(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof value.id === 'string' &&
    value.id !== '' &&
    typeof value.title === 'string' &&
    value.title.trim() !== '' &&
    typeof value.done === 'boolean'
  )
}

/**
 * Đọc danh sách đã lưu, không sửa và không ghi đè dữ liệu gốc.
 * state: 'ok' | 'missing' (chưa có) | 'corrupt' (JSON hoặc phần tử sai) | 'duplicate' (trùng id) | 'inaccessible' (không đọc được).
 * Phần tử sai cấu trúc bị bỏ qua và đếm ở `dropped`; phần còn đọc được vẫn trả về.
 * Trùng id thì cả danh sách bị coi là hỏng: một thao tác trên một hàng sẽ đụng hàng khác.
 * @param {Storage} [storage]
 * @returns {{ tasks: Array<{ id: string, title: string, done: boolean }>, state: string, raw: string|null, dropped: number }}
 */
export function loadTasks(storage) {
  let raw
  try {
    const store = storage ?? globalThis.localStorage
    raw = store.getItem(STORAGE_KEY)
  } catch {
    return { tasks: [], state: 'inaccessible', raw: null, dropped: 0 }
  }
  if (raw === null) return { tasks: [], state: 'missing', raw: null, dropped: 0 }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { tasks: [], state: 'corrupt', raw, dropped: 0 }
  }
  if (!Array.isArray(parsed)) return { tasks: [], state: 'corrupt', raw, dropped: 0 }

  const tasks = parsed.filter(isStoredTask)
  const dropped = parsed.length - tasks.length
  const ids = new Set()
  for (const task of tasks) {
    if (ids.has(task.id)) return { tasks: [], state: 'duplicate', raw, dropped: 0 }
    ids.add(task.id)
  }
  return { tasks, state: dropped > 0 ? 'corrupt' : 'ok', raw, dropped }
}

/**
 * Ghi danh sách xuống localStorage. Không ném lỗi: trả `ok: false` kèm thông báo tiếng Việt.
 * @param {Array<{ id: string, title: string, done: boolean }>} tasks
 * @param {Storage} [storage]
 * @returns {{ ok: boolean, raw: string, error: string }}
 */
export function saveTasks(tasks, storage) {
  let raw = ''
  try {
    raw = JSON.stringify(tasks)
    const store = storage ?? globalThis.localStorage
    store.setItem(STORAGE_KEY, raw)
    return { ok: true, raw, error: '' }
  } catch {
    return { ok: false, raw, error: SAVE_ERROR }
  }
}