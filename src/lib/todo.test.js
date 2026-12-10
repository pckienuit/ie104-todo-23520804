import { describe, it, expect, beforeEach } from 'vitest'
import {
  createTask,
  toggleTask,
  countRemaining,
  filterTasks,
  removeTask,
  loadTasks,
  saveTasks,
  STORAGE_KEY,
} from './todo'

describe('createTask', () => {
  it('từ chối tên rỗng', () => {
    expect(() => createTask('')).toThrow()
  })

  it('từ chối tên chỉ có khoảng trắng', () => {
    expect(() => createTask('   ')).toThrow()
  })

  it('bỏ khoảng trắng hai đầu tên', () => {
    expect(createTask('  Mua sữa  ').title).toBe('Mua sữa')
  })

  it('chấp nhận tên đúng 1 ký tự', () => {
    expect(createTask('a').title).toHaveLength(1)
  })

  it('chấp nhận tên đúng 100 ký tự', () => {
    expect(createTask('a'.repeat(100)).title).toHaveLength(100)
  })

  it('từ chối tên 101 ký tự', () => {
    expect(() => createTask('a'.repeat(101))).toThrow()
  })

  it('tạo việc ở trạng thái chưa xong với id riêng', () => {
    const a = createTask('Việc A')
    const b = createTask('Việc A')
    expect(a.done).toBe(false)
    expect(a.id).not.toBe(b.id)
  })
})

describe('toggleTask', () => {
  it('đánh dấu hoàn thành rồi bỏ hoàn thành', () => {
    const task = createTask('Nộp báo cáo')
    const done = toggleTask([task], task.id)
    expect(done[0].done).toBe(true)
    expect(toggleTask(done, task.id)[0].done).toBe(false)
  })

  it('giữ nguyên danh sách khi id không tồn tại', () => {
    const task = createTask('Việc A')
    const tasks = [task]
    const next = toggleTask(tasks, 'khong-co')
    expect(next).toEqual(tasks)
    expect(next).not.toBe(tasks)
  })

  it('không sửa mảng gốc', () => {
    const task = createTask('Việc A')
    const tasks = [task]
    toggleTask(tasks, task.id)
    expect(tasks[0].done).toBe(false)
  })
})

describe('countRemaining', () => {
  it('trả về 0 với danh sách rỗng', () => {
    expect(countRemaining([])).toBe(0)
  })

  it('đếm đúng số việc chưa xong trong danh sách trộn', () => {
    const a = createTask('Việc A')
    const b = createTask('Việc B')
    const c = createTask('Việc C')
    const tasks = toggleTask([a, b, c], b.id)
    expect(countRemaining(tasks)).toBe(2)
  })

  it('trả về 0 khi mọi việc đã xong', () => {
    const task = createTask('Việc A')
    expect(countRemaining(toggleTask([task], task.id))).toBe(0)
  })
})

describe('filterTasks', () => {
  const a = createTask('Việc A')
  const b = createTask('Việc B')
  const tasks = toggleTask([a, b], a.id)

  it('trả về toàn bộ danh sách với bộ lọc all', () => {
    expect(filterTasks(tasks, 'all')).toHaveLength(2)
  })

  it('chỉ trả về việc chưa xong với bộ lọc active', () => {
    expect(filterTasks(tasks, 'active').map((task) => task.title)).toEqual(['Việc B'])
  })

  it('chỉ trả về việc đã xong với bộ lọc done', () => {
    expect(filterTasks(tasks, 'done').map((task) => task.title)).toEqual(['Việc A'])
  })

  it('trả về danh sách rỗng khi không việc nào khớp', () => {
    expect(filterTasks([], 'done')).toEqual([])
    expect(filterTasks([a], 'done')).toEqual([])
  })

  it('không sửa mảng gốc', () => {
    filterTasks(tasks, 'active')
    expect(tasks).toHaveLength(2)
  })
})

describe('removeTask', () => {
  it('bỏ đúng công việc theo id', () => {
    const a = createTask('Việc A')
    const b = createTask('Việc B')
    expect(removeTask([a, b], a.id).map((task) => task.title)).toEqual(['Việc B'])
  })

  it('giữ nguyên danh sách khi id không tồn tại', () => {
    const a = createTask('Việc A')
    expect(removeTask([a], 'khong-co')).toEqual([a])
  })

  it('danh sách rỗng vẫn trả về mảng rỗng', () => {
    expect(removeTask([], 'bat-ky')).toEqual([])
  })

  it('không sửa mảng gốc', () => {
    const a = createTask('Việc A')
    const tasks = [a]
    removeTask(tasks, a.id)
    expect(tasks).toHaveLength(1)
  })
})

describe('loadTasks và saveTasks', () => {
  beforeEach(() => localStorage.clear())

  it('lưu rồi đọc lại đúng danh sách', () => {
    const tasks = [createTask('Việc A'), createTask('Việc B')]
    saveTasks(tasks)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(tasks))
    expect(loadTasks()).toEqual(tasks)
  })

  it('chưa có dữ liệu thì trả mảng rỗng', () => {
    expect(loadTasks()).toEqual([])
  })

  it('dữ liệu hỏng không làm sập trang, trả mảng rỗng', () => {
    localStorage.setItem(STORAGE_KEY, '{hỏng')
    expect(loadTasks()).toEqual([])
  })

  it('dữ liệu không phải mảng thì trả mảng rỗng', () => {
    localStorage.setItem(STORAGE_KEY, '{"a":1}')
    expect(loadTasks()).toEqual([])
  })

  it('giữ nguyên trạng thái hoàn thành khi đọc lại', () => {
    const task = createTask('Việc A')
    saveTasks(toggleTask([task], task.id))
    expect(loadTasks()[0].done).toBe(true)
  })
})