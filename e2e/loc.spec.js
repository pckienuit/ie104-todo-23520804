import { test, expect } from '@playwright/test'

test('lọc việc chưa xong và đã xong', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Tên công việc').fill('Việc chưa xong')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByLabel('Tên công việc').fill('Việc đã xong')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Việc đã xong' }).check()

  await page.getByRole('button', { name: 'Chưa xong' }).click()
  await expect(page.getByText('Việc chưa xong')).toBeVisible()
  await expect(page.getByText('Việc đã xong')).toHaveCount(0)

  await page.getByRole('button', { name: 'Đã xong' }).click()
  await expect(page.getByText('Việc đã xong')).toBeVisible()
  await expect(page.getByText('Việc chưa xong')).toHaveCount(0)

  await page.getByRole('button', { name: 'Tất cả' }).click()
  await expect(page.getByText('Việc chưa xong')).toBeVisible()
  await expect(page.getByText('Việc đã xong')).toBeVisible()
})