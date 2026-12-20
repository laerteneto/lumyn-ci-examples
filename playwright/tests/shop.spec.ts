import { test, expect } from '@lumyn/playwright/fixture';

// The page is a file of this repository, opened without a server.
const shop = new URL('../../page/index.html', import.meta.url).href;

test.describe('Tiny Shop', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(shop);
  });

  test('shows an empty cart', async ({ page }) => {
    await expect(page).toHaveTitle('Tiny Shop');
    await expect(page.locator('#cart-count')).toHaveText('0');
    await expect(page.locator('#cart-total')).toHaveText('0.00');
  });

  test(
    'calculates the cart total @smoke',
    {
      annotation: [
        { type: 'severity', description: 'critical' },
        { type: 'owner', description: 'Ana Souza' },
        { type: 'description', description: 'The total must be the sum of every item.' },
        { type: 'feature', description: 'Cart' },
        { type: 'parameter', description: 'products=Notebook, Pen' },
      ],
    },
    async ({ page }, testInfo) => {
      await test.step('add the products', async () => {
        await page.locator('button[data-name="Notebook"]').click();
        await page.locator('button[data-name="Pen"]').click();
      });

      await testInfo.attach('cart', { body: JSON.stringify({ items: 2 }), contentType: 'application/json' });
      await expect(page.locator('#cart-count')).toHaveText('2');
      await expect(page.locator('#cart-total')).toHaveText('25.40');
    },
  );

  test('tells that a coupon is not valid', async ({ page }) => {
    await page.locator('#coupon').fill('FREE100');
    await page.locator('#apply-coupon').click(); // the page logs a console error here
    await expect(page.locator('#coupon-message')).toHaveText('This coupon is not valid.');
  });

  // Fails on purpose: the report needs a failure to show the screenshot and the replay.
  test('gives a discount on the second item', async ({ page }) => {
    await page.locator('button[data-name="Notebook"]').click();
    await page.locator('button[data-name="Notebook"]').click();
    await expect(page.locator('#cart-total')).toHaveText('39.42');
  });
});
