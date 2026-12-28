import { expect, setupTest, test } from './utils'

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await setupTest(page)
  })

  test('shows the heading and the line search', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'האוטובוס הגיע בזמן? בודקים כאן', level: 1 }),
    ).toBeVisible()
    await expect(page.getByPlaceholder('מספר קו, למשל 480')).toBeVisible()
  })

  test('clicking a page link navigates to that page', async ({ page }) => {
    await page.locator('.page-link', { hasText: 'עצירות בתחנה' }).click()
    await expect(page).toHaveURL(/station-stops/)
  })

  test('shows copyright in footer', async ({ page }) => {
    await expect(page.locator('footer')).toContainText('הסדנא לידע ציבורי')
  })
})
