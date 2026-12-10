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