import { test, expect } from '@playwright/test'

test('thao tác từ DOM cũ ngay sau sự kiện storage không ghi đè bản mới của tab khác', async ({
  context,
}) => {
  const tabA = await context.newPage()
  const tabB = await context.newPage()
  await tabA.goto('/')
  await tabB.goto('/')

  await tabA.getByLabel('Tên công việc').fill('Nháp thẻ A')

  // Listener này đăng ký sau listener của app nên chạy trong cùng lượt xử lý
  // sự kiện storage, sau khi app đã đổi snapshot nhưng trước khi React render lại.
  await tabA.evaluate(() => {
    window.__doiMotLan = true
    window.addEventListener('storage', (event) => {
      if (!window.__doiMotLan || event.key !== 'todos') return
      window.__doiMotLan = false
      document.querySelector('.add-form button[type="submit"]').click()
    })
  })

  await tabB.getByLabel('Tên công việc').fill('Remote mới')
  await tabB.getByRole('button', { name: 'Thêm' }).click()

  await expect
    .poll(() =>
      tabA.evaluate(() => JSON.parse(localStorage.getItem('todos')).map((task) => task.title)),
    )
    .toEqual(['Remote mới', 'Nháp thẻ A'])

  await expect(tabA.getByText('Remote mới')).toBeVisible()
  await expect(tabA.getByText('Nháp thẻ A')).toBeVisible()
  await expect(tabA.getByRole('alert')).toHaveCount(0)
})

test('trùng ID trong localStorage: báo lỗi, không hiện hàng và không ghi đè bản gốc', async ({
  page,
}) => {
  const raw = JSON.stringify([
    { id: 'same', title: 'Việc A', done: false },
    { id: 'same', title: 'Việc B', done: false },
  ])
  await page.goto('/')
  await page.evaluate((value) => localStorage.setItem('todos', value), raw)
  await page.reload()

  await expect(page.getByRole('alert')).toContainText('trùng mã nhận diện')
  await expect(page.getByText('Việc A')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Xóa' })).toHaveCount(0)
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('todos'))).toBe(raw)
})

test('dữ liệu hỏng: chặn thao tác và giữ bản nháp trong ô nhập', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('todos', '{hỏng'))
  await page.reload()

  await page.getByLabel('Tên công việc').fill('Nháp cần giữ')
  await page.getByRole('button', { name: 'Thêm' }).click()

  await expect(page.getByLabel('Tên công việc')).toHaveValue('Nháp cần giữ')
  await expect(page.getByRole('alert')).toContainText('chỉ đọc')
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('todos'))).toBe('{hỏng')
})