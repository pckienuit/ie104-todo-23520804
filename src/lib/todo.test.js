import { describe, it, expect, beforeEach, vi } from 'vitest'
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

  it('id mới không trùng khi tạo liên tiếp trong cùng một mili giây', () => {
    const ids = new Set(Array.from({ length: 50 }, () => createTask('Việc').id))
    expect(ids.size).toBe(50)
  })

  it('hai tab thiếu randomUUID vẫn tạo id khác nhau khi cùng thời điểm', async () => {
    let fill = 0
    const now = vi.spyOn(Date, 'now').mockReturnValue(1770000000000)
    vi.stubGlobal('crypto', {
      getRandomValues(bytes) {
        fill += 1
        bytes.fill(fill)
        return bytes
      },
    })
    try {
      vi.resetModules()
      const tabA = await import('./todo')
      vi.resetModules()
      const tabB = await import('./todo')
      expect(tabA.createTask('Việc A').id).not.toBe(tabB.createTask('Việc B').id)
    } finally {
      now.mockRestore()
      vi.unstubAllGlobals()
      vi.resetModules()
    }
  })

  it('báo lỗi rõ khi trình duyệt không có nguồn ngẫu nhiên an toàn', async () => {
    vi.stubGlobal('crypto', {})
    try {
      vi.resetModules()
      const { createTask: create } = await import('./todo')
      expect(() => create('Việc A')).toThrow(/mã nhận diện an toàn/)
    } finally {
      vi.unstubAllGlobals()
      vi.resetModules()
    }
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

  it('đặt trạng thái đích rõ ràng thay vì đảo trạng thái hiện tại', () => {
    const task = { ...createTask('Việc A'), done: true }
    expect(toggleTask([task], task.id, true)[0].done).toBe(true)
    expect(toggleTask([task], task.id, false)[0].done).toBe(false)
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
    const saved = saveTasks(tasks)
    expect(saved.ok).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(tasks))
    expect(loadTasks().tasks).toEqual(tasks)
  })

  it('chưa có dữ liệu thì báo missing, không phải dữ liệu hỏng', () => {
    expect(loadTasks()).toEqual({ tasks: [], state: 'missing', raw: null, dropped: 0 })
  })

  it('JSON sai cú pháp: báo corrupt và giữ nguyên bản gốc', () => {
    localStorage.setItem(STORAGE_KEY, '{hỏng')
    const result = loadTasks()
    expect(result.state).toBe('corrupt')
    expect(result.raw).toBe('{hỏng')
    expect(result.tasks).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{hỏng')
  })

  it('dữ liệu không phải mảng thì báo corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{"a":1}')
    expect(loadTasks().state).toBe('corrupt')
  })

  it('giữ nguyên trạng thái hoàn thành khi đọc lại', () => {
    const task = createTask('Việc A')
    saveTasks(toggleTask([task], task.id))
    expect(loadTasks().tasks[0].done).toBe(true)
  })

  it('bỏ phần tử null, giữ việc hợp lệ và báo corrupt', () => {
    const valid = { id: 't1', title: 'Việc A', done: false }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([valid, null]))
    const result = loadTasks()
    expect(result.state).toBe('corrupt')
    expect(result.tasks).toEqual([valid])
    expect(result.dropped).toBe(1)
  })

  it('loại phần tử sai kiểu id/title/done thay vì hiển thị sai', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 't1', title: 'Việc A', done: 'false' },
        { id: 2, title: 'Việc B', done: false },
        { id: 't3', title: '   ', done: false },
        { id: 't4', title: 'Việc D', done: true },
      ]),
    )
    const result = loadTasks()
    expect(result.state).toBe('corrupt')
    expect(result.tasks).toEqual([{ id: 't4', title: 'Việc D', done: true }])
    expect(result.dropped).toBe(3)
  })

  it('phân biệt localStorage không truy cập được với dữ liệu hỏng', () => {
    const blocked = {
      getItem() {
        throw new DOMException('blocked', 'SecurityError')
      },
    }
    expect(loadTasks(blocked)).toEqual({ tasks: [], state: 'inaccessible', raw: null, dropped: 0 })
  })

  it('saveTasks trả lỗi thay vì ném khi hết dung lượng', () => {
    const full = {
      getItem: () => null,
      setItem() {
        throw new DOMException('full', 'QuotaExceededError')
      },
    }
    const result = saveTasks([], full)
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/Chưa lưu được/)
    expect(result.error).toMatch(/hết dung lượng/)
  })

  it('trùng id: coi cả snapshot là hỏng, giữ raw và không trả hàng nào', () => {
    const raw = JSON.stringify([
      { id: 'same', title: 'Việc A', done: false },
      { id: 'same', title: 'Việc B', done: false },
    ])
    localStorage.setItem(STORAGE_KEY, raw)

    const result = loadTasks()

    expect(result).toEqual({ tasks: [], state: 'duplicate', raw, dropped: 0 })
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
  })

  it('saveTasks trả lỗi thay vì ném khi không serialize được', () => {
    const circular = { id: 't1', title: 'Việc A', done: false }
    circular.self = circular

    const result = saveTasks([circular])

    expect(result.ok).toBe(false)
    expect(result.raw).toBe('')
    expect(result.error).toMatch(/Chưa lưu được/)
  })
})