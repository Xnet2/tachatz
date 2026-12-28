import { expect, setupTest, test } from './utils'

test('should display logo and menu items correctly', async ({ page }) => {
  await setupTest(page)
  await expect(page.locator('.main-header .header-logo')).toHaveAccessibleName('נתוני תחב"צ')
  await expect(page.locator('ul > li a')).toContainText([
    'ראשי',
    'חיפוש קו',
    'מפת תחבורה',
    'דירוג החברות',
    'עצירות בתחנה',
  ])
})
