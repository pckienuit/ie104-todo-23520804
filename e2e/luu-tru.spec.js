import { test, expect } from '@playwright/test'

test('tải lại trang vẫn còn danh sách và trạng thái hoàn thành', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Tên công việc').fill('Tưới cây')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Tưới cây' }).check()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()

  await page.reload()

  await expect(page.getByText('Tưới cây')).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Tưới cây' })).toBeChecked()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()

  await page.getByRole('button', { name: 'Xóa' }).click()
  await expect(page.getByText('Chưa có việc nào.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Chưa có việc nào.')).toBeVisible()
})