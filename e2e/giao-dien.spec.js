import { test, expect } from '@playwright/test'

function luminance(color) {
  const match = color.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)/)
  if (!match) throw new Error(`Không đọc được màu: ${color}`)
  const [r, g, b] = match
    .slice(1, 4)
    .map(Number)
    .map((value) => {
      const channel = value / 255
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

test('viền control và placeholder đạt tương phản tối thiểu', async ({ page }) => {
  await page.goto('/')
  const input = page.getByLabel('Tên công việc')
  const inputStyles = await input.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      border: style.borderTopColor,
      background: style.backgroundColor,
      placeholder: getComputedStyle(element, '::placeholder').color,
      bodyBackground: getComputedStyle(document.body).backgroundColor,
    }
  })
  expect(contrast(inputStyles.border, inputStyles.background)).toBeGreaterThanOrEqual(3)
  expect(contrast(inputStyles.placeholder, inputStyles.background)).toBeGreaterThanOrEqual(4.5)

  await input.fill('Việc A')
  await page.getByRole('button', { name: 'Thêm' }).click()

  const filterBorder = await page
    .getByRole('button', { name: 'Tất cả' })
    .evaluate((element) => getComputedStyle(element).borderTopColor)
  expect(contrast(filterBorder, inputStyles.bodyBackground)).toBeGreaterThanOrEqual(3)

  const deleteBorder = await page
    .getByRole('button', { name: 'Xóa' })
    .evaluate((element) => getComputedStyle(element).borderTopColor)
  expect(contrast(deleteBorder, inputStyles.bodyBackground)).toBeGreaterThanOrEqual(3)
})

test('xóa hàng thì focus sang hàng còn lại thay vì body', async ({ page }) => {
  await page.goto('/')
  for (const name of ['Việc A', 'Việc B']) {
    await page.getByLabel('Tên công việc').fill(name)
    await page.getByRole('button', { name: 'Thêm' }).click()
  }
  await page.getByRole('button', { name: 'Xóa' }).first().click()
  const focused = await page.evaluate(() => ({
    tag: document.activeElement?.tagName ?? '',
    label: document.activeElement?.getAttribute('aria-label') ?? '',
  }))
  expect(focused.tag).toBe('INPUT')
  expect(focused.label).toBe('Việc B')
})

test('hoàn thành việc trong bộ lọc Chưa xong thì focus sang việc kế tiếp', async ({ page }) => {
  await page.goto('/')
  for (const name of ['Việc A', 'Việc B']) {
    await page.getByLabel('Tên công việc').fill(name)
    await page.getByRole('button', { name: 'Thêm' }).click()
  }
  await page.getByRole('button', { name: 'Chưa xong' }).click()
  await page.getByRole('checkbox', { name: 'Việc A' }).click()
  const focused = await page.evaluate(() => ({
    tag: document.activeElement?.tagName ?? '',
    label: document.activeElement?.getAttribute('aria-label') ?? '',
  }))
  expect(focused.tag).toBe('INPUT')
  expect(focused.label).toBe('Việc B')
})
