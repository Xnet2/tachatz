import { expect, setupTest, test, visitPage } from '../utils'
import linkTests from './linksMetadata'

test.describe('About Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await setupTest(page)
    await visitPage(page, 'about_title')
  })

  test('after clicking "about" menu item, user should redirect to "about" page', async ({
    page,
  }) => {
    const locator = page.locator('.sidebar-menu').getByRole('link', { name: /אודות/ })
    await expect(locator).toHaveAttribute('aria-current', 'page')
  })

  test('page title should be `מהו האתר?`', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'מהו האתר?' })).toBeVisible()
  })

  for (const { name, linkName, expectedURL, expectedHeading, expectedHref } of linkTests) {
    test(`clicking ${name} leads to correct destination`, async ({ page }) => {
      if (expectedHref) {
        // For links to external domains that may be blocked (e.g. stride-api in CI),
        // verify the href attribute instead of navigating
        const link = page.getByRole('link', { name: linkName })
        await expect(link).toHaveAttribute('href', expectedHref)
        return
      }
      await page.getByRole('link', { name: linkName }).click()
      if (expectedURL) {
        await expect(page).toHaveURL(expectedURL)
      }
      if (expectedHeading) {
        await page.getByRole('heading', { name: expectedHeading }).waitFor()
      }
    })
  }
})
