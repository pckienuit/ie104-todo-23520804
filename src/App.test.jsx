import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, beforeEach } from 'vitest'
import App from './App'

beforeEach(() => localStorage.clear())

it('thêm việc mới và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'Mua sữa')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()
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
  expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()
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
  expect(screen.getByText('Còn 2 việc')).toBeInTheDocument()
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