import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, beforeEach, vi } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './lib/todo'

beforeEach(() => localStorage.clear())

function seedTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

it('thêm việc mới và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Mua sữa')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('báo lỗi và không thêm khi tên chỉ có khoảng trắng', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), '   ')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Tên công việc phải từ 1 đến 100 ký tự')
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('đánh dấu hoàn thành bằng checkbox mang tên việc', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Nộp báo cáo')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.click(screen.getByRole('checkbox', { name: 'Nộp báo cáo' }))
  expect(screen.getByRole('checkbox', { name: 'Nộp báo cáo' })).toBeChecked()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('hiện trạng thái rỗng khi chưa có việc', () => {
  render(<App />)
  expect(screen.getByText('Chưa có việc nào.')).toBeInTheDocument()
})

it('lọc việc chưa xong và đã xong bằng ba nút lọc', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc chưa xong')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.type(screen.getByLabelText('Tên công việc'), 'Việc đã xong')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.click(screen.getByRole('checkbox', { name: 'Việc đã xong' }))

  await user.click(screen.getByRole('button', { name: 'Chưa xong' }))
  expect(screen.getByText('Việc chưa xong')).toBeInTheDocument()
  expect(screen.queryByText('Việc đã xong')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  expect(screen.getByText('Việc đã xong')).toBeInTheDocument()
  expect(screen.queryByText('Việc chưa xong')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Tất cả' }))
  expect(screen.getByText('Việc chưa xong')).toBeInTheDocument()
  expect(screen.getByText('Việc đã xong')).toBeInTheDocument()
})

it('báo không khớp bộ lọc khi bộ lọc đang chọn không có việc nào', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc chưa xong')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.click(screen.getByRole('button', { name: 'Đã xong' }))

  expect(screen.getByText('Không có việc nào khớp bộ lọc.')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('xóa việc bằng nút Xóa và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc A')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.type(screen.getByLabelText('Tên công việc'), 'Việc B')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()

  const deleteButtons = screen.getAllByRole('button', { name: 'Xóa' })
  expect(deleteButtons).toHaveLength(2)
  await user.click(deleteButtons[0])

  expect(screen.queryByText('Việc A')).not.toBeInTheDocument()
  expect(screen.getByText('Việc B')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('xóa việc cuối cùng thì hiện lại trạng thái rỗng', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc duy nhất')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.click(screen.getByRole('button', { name: 'Xóa' }))

  expect(screen.getByText('Chưa có việc nào.')).toBeInTheDocument()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('giữ danh sách sau khi ứng dụng được gắn lại từ đầu', async () => {
  const user = userEvent.setup()
  const first = render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Tưới cây')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  await user.click(screen.getByRole('checkbox', { name: 'Tưới cây' }))
  first.unmount()

  render(<App />)
  expect(screen.getByText('Tưới cây')).toBeInTheDocument()
  expect(screen.getByRole('checkbox', { name: 'Tưới cây' })).toBeChecked()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('dữ liệu hỏng: báo lỗi, không ghi đè bản gốc và không làm trắng trang', async () => {
  const raw = '{hỏng'
  seedTasks([])
  localStorage.setItem(STORAGE_KEY, raw)
  render(<App />)
  expect(screen.getByRole('alert')).toHaveTextContent(/Dữ liệu đã lưu bị hỏng/)
  expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
})

it('mảng có phần tử null: giữ việc đọc được và không tự ghi đè', () => {
  const raw = JSON.stringify([{ id: 't1', title: 'Việc còn đọc được', done: false }, null])
  localStorage.setItem(STORAGE_KEY, raw)
  render(<App />)
  expect(screen.getByText('Việc còn đọc được')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent(/bỏ qua 1 mục/)
  expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
})

it('dữ liệu hỏng: chặn thêm việc, giữ nội dung ô nhập và không ghi đè bản gốc', async () => {
  const user = userEvent.setup()
  const raw = '{hỏng'
  localStorage.setItem(STORAGE_KEY, raw)
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc mới')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  expect(screen.getByLabelText('Tên công việc')).toHaveValue('Việc mới')
  expect(screen.queryByRole('checkbox', { name: 'Việc mới' })).not.toBeInTheDocument()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
  expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
  expect(screen.getByRole('alert')).toHaveTextContent(/chỉ đọc/)
})

it('chỉ đọc: phục hồi dữ liệu thì giữ bản nháp đang nhập và cho lưu tiếp', async () => {
  const user = userEvent.setup()
  localStorage.setItem(STORAGE_KEY, '{hỏng')
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Nháp cần giữ')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByLabelText('Tên công việc')).toHaveValue('Nháp cần giữ')

  const next = JSON.stringify([{ id: 'o1', title: 'Việc thẻ B', done: false }])
  act(() => {
    localStorage.setItem(STORAGE_KEY, next)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: next }))
  })

  expect(screen.getByLabelText('Tên công việc')).toHaveValue('Nháp cần giữ')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByText('Việc thẻ B')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).map((task) => task.title)).toEqual([
    'Việc thẻ B',
    'Nháp cần giữ',
  ])
  expect(screen.getByLabelText('Tên công việc')).toHaveValue('')
})

it('ghi thất bại: cảnh báo chưa lưu thay vì giả vờ đã lưu', async () => {
  const user = userEvent.setup()
  render(<App />)
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  try {
    await user.type(screen.getByLabelText('Tên công việc'), 'Việc A')
    await user.click(screen.getByRole('button', { name: 'Thêm' }))
    expect(screen.getByText('Việc A')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/Chưa lưu được/)
    expect(screen.getByRole('alert')).toHaveTextContent(/hết dung lượng/)
  } finally {
    setItem.mockRestore()
  }
})

it('tab khác đã ghi thì không ghi đè, báo xung đột', async () => {
  const user = userEvent.setup()
  render(<App />)
  const otherTab = JSON.stringify([{ id: 'o1', title: 'Việc thẻ B', done: false }])
  localStorage.setItem(STORAGE_KEY, otherTab)

  await user.type(screen.getByLabelText('Tên công việc'), 'Việc thẻ A')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  expect(localStorage.getItem(STORAGE_KEY)).toBe(otherTab)
  expect(screen.getByRole('alert')).toHaveTextContent(/Tab khác/)
  expect(screen.getByText('Việc thẻ A')).toBeInTheDocument()
})

it('nhận thay đổi từ tab khác khi chưa có thay đổi chưa lưu', () => {
  render(<App />)
  const next = JSON.stringify([{ id: 'o1', title: 'Từ tab khác', done: false }])
  act(() => {
    localStorage.setItem(STORAGE_KEY, next)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: next }))
  })
  expect(screen.getByText('Từ tab khác')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('không tự bỏ thay đổi chưa lưu khi tab khác ghi', async () => {
  const user = userEvent.setup()
  render(<App />)
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  try {
    await user.type(screen.getByLabelText('Tên công việc'), 'Việc chưa lưu')
    await user.click(screen.getByRole('button', { name: 'Thêm' }))
  } finally {
    setItem.mockRestore()
  }

  const next = JSON.stringify([{ id: 'o1', title: 'Việc thẻ khác', done: false }])
  act(() => {
    localStorage.setItem(STORAGE_KEY, next)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: next }))
  })

  expect(screen.getByText('Việc chưa lưu')).toBeInTheDocument()
  expect(screen.getByRole('alert')).toHaveTextContent(/Tab khác/)
})

it('sau khi xóa, focus sang việc còn lại thay vì body', async () => {
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['Việc A', 'Việc B']) {
    await user.type(screen.getByLabelText('Tên công việc'), name)
    await user.click(screen.getByRole('button', { name: 'Thêm' }))
  }

  await user.click(screen.getAllByRole('button', { name: 'Xóa' })[0])

  expect(screen.getByRole('checkbox', { name: 'Việc B' })).toHaveFocus()
})

it('xóa việc cuối cùng thì focus về ô nhập', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Việc duy nhất')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  await user.click(screen.getByRole('button', { name: 'Xóa' }))

  expect(screen.getByLabelText('Tên công việc')).toHaveFocus()
})

it('hoàn thành việc trong bộ lọc Chưa xong thì focus sang việc kế tiếp', async () => {
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['Việc A', 'Việc B']) {
    await user.type(screen.getByLabelText('Tên công việc'), name)
    await user.click(screen.getByRole('button', { name: 'Thêm' }))
  }
  await user.click(screen.getByRole('button', { name: 'Chưa xong' }))
  await user.click(screen.getByRole('checkbox', { name: 'Việc A' }))

  expect(screen.getByRole('checkbox', { name: 'Việc B' })).toHaveFocus()
})

it('trùng ID: giữ nguyên bản gốc, không hiện hàng nào và báo dữ liệu hỏng', () => {
  const raw = JSON.stringify([
    { id: 'same', title: 'Việc A', done: false },
    { id: 'same', title: 'Việc B', done: false },
  ])
  localStorage.setItem(STORAGE_KEY, raw)
  render(<App />)

  expect(screen.getByRole('alert')).toHaveTextContent(/trùng mã nhận diện/)
  expect(screen.queryByText('Việc A')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Xóa' })).not.toBeInTheDocument()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
  expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
})

it('thao tác từ DOM cũ ngay sau sự kiện storage không ghi đè bản mới của tab khác', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Nháp thẻ A')

  const remote = JSON.stringify([{ id: 'o1', title: 'Remote mới', done: false }])
  localStorage.setItem(STORAGE_KEY, remote)

  // Listener này đăng ký sau listener của app nên chạy sau khi app đã đổi
  // `lastRaw` nhưng trước khi React render lại: submit vẫn dùng handler DOM cũ.
  const staleSubmit = () => screen.getByRole('button', { name: 'Thêm' }).click()
  window.addEventListener('storage', staleSubmit)
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: remote }))
  })
  window.removeEventListener('storage', staleSubmit)

  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).map((task) => task.title)).toEqual([
    'Remote mới',
    'Nháp thẻ A',
  ])
})

it('checkbox DOM cũ đặt đúng trạng thái tab khác vừa đổi, không hoàn tác', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Việc A')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  const [saved] = JSON.parse(localStorage.getItem(STORAGE_KEY))
  const remote = JSON.stringify([{ ...saved, done: true }])
  localStorage.setItem(STORAGE_KEY, remote)

  // Listener đăng ký sau listener của app: bấm checkbox A khi DOM còn bỏ chọn,
  // trước khi React render lại từ sự kiện storage.
  const staleClick = () => screen.getByRole('checkbox', { name: 'Việc A' }).click()
  window.addEventListener('storage', staleClick)
  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        newValue: remote,
        storageArea: localStorage,
      }),
    )
  })
  window.removeEventListener('storage', staleClick)

  expect(screen.getByRole('checkbox', { name: 'Việc A' })).toBeChecked()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY))[0].done).toBe(true)
})

it('sự kiện sessionStorage không thay cảnh báo chưa lưu của localStorage', async () => {
  const user = userEvent.setup()
  render(<App />)
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  try {
    await user.type(screen.getByLabelText('Tên công việc'), 'Nháp khi hết chỗ')
    await user.click(screen.getByRole('button', { name: 'Thêm' }))
  } finally {
    setItem.mockRestore()
  }
  expect(screen.getByRole('alert')).toHaveTextContent(/Chưa lưu được/)

  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', { key: null, newValue: null, storageArea: sessionStorage }),
    )
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        newValue: 'từ session',
        storageArea: sessionStorage,
      }),
    )
  })

  expect(screen.getByRole('alert')).toHaveTextContent(/Chưa lưu được/)
  expect(screen.getByText('Nháp khi hết chỗ')).toBeInTheDocument()
})

it('tab khác gọi localStorage.clear() thì danh sách trống theo, không giữ hàng cũ', () => {
  seedTasks([{ id: 't1', title: 'Việc cũ', done: false }])
  render(<App />)
  expect(screen.getByText('Việc cũ')).toBeInTheDocument()

  act(() => {
    localStorage.clear()
    window.dispatchEvent(new StorageEvent('storage', { key: null, newValue: null }))
  })

  expect(screen.queryByText('Việc cũ')).not.toBeInTheDocument()
  expect(screen.getByText('Chưa có việc nào.')).toBeInTheDocument()
})