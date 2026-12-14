const { test, expect } = require('@playwright/test');

const viewports = [
  { width: 320, height: 740, label: 'small mobile' },
  { width: 360, height: 800, label: 'compact mobile' },
  { width: 390, height: 844, label: 'mobile' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1280, height: 800, label: 'desktop' }
];

for (const viewport of viewports) {
  test(`homepage has no horizontal overflow at ${viewport.width}px (${viewport.label})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await expect(page.locator('#react-home .top-slideshow')).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));

    expect(dimensions.document, 'document must not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(dimensions.body, 'body must not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport + 1);
  });

  test(`header does not cover page content at ${viewport.width}px (${viewport.label})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await expect(page.locator('#react-home .top-slideshow')).toBeVisible();

    const layout = await page.evaluate(() => {
      const header = document.querySelector('body.home-anime header').getBoundingClientRect();
      const content = document.querySelector('body.home-anime .content').getBoundingClientRect();
      return { headerBottom: header.bottom, contentTop: content.top };
    });

    expect(layout.contentTop).toBeGreaterThanOrEqual(layout.headerBottom - 1);
  });
}

test('mobile navigation opens and closes accessibly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  const menu = page.locator('#main-nav-list');

  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toBeVisible();

  await menu.getByRole('link', { name: /Our vision/ }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
