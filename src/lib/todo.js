/**
 * Logic thuần cho danh sách công việc: nhận dữ liệu, trả dữ liệu mới.
 * Không đụng tới DOM, React hay localStorage.
 */

export const TITLE_MIN = 1
export const TITLE_MAX = 100

let seq = 0

function newId() {
  seq += 1
  return `t${Date.now().toString(36)}${seq}`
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
 * Đảo trạng thái hoàn thành của công việc có id tương ứng.
 * @param {Array<{ id: string, title: string, done: boolean }>} tasks
 * @param {string} id
 */
export function toggleTask(tasks, id) {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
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

/**
 * Đọc danh sách đã lưu. Dữ liệu hỏng hoặc không phải mảng thì coi như danh sách rỗng.
 * ponytail: chỉ kiểm tra kiểu mảng, chưa kiểm từng phần tử; nâng cấp khi cần đồng bộ đa tab.
 */
export function loadTasks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Ghi danh sách xuống localStorage. Trình duyệt chặn ghi thì bỏ qua, không làm sập trang.
 * @param {Array<{ id: string, title: string, done: boolean }>} tasks
 */
export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Hết dung lượng hoặc chế độ riêng tư: danh sách vẫn dùng được trong phiên hiện tại.
  }
}