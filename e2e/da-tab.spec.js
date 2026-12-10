import { test, expect } from '@playwright/test'

test('hai tab đồng bộ, không mất việc của nhau', async ({ context }) => {
  const tabA = await context.newPage()
  const tabB = await context.newPage()
  await tabA.goto('/')
  await tabB.goto('/')

  await tabA.getByLabel('Tên công việc').fill('Việc thẻ A')
  await tabA.getByRole('button', { name: 'Thêm' }).click()
  await expect(tabB.getByText('Việc thẻ A')).toBeVisible()

  await tabB.getByLabel('Tên công việc').fill('Việc thẻ B')
  await tabB.getByRole('button', { name: 'Thêm' }).click()
  await expect(tabA.getByText('Việc thẻ B')).toBeVisible()

  await tabA.reload()
  await expect(tabA.getByText('Việc thẻ A')).toBeVisible()
  await expect(tabA.getByText('Việc thẻ B')).toBeVisible()
})
