import { $, $$, browser, expect } from '@wdio/globals';
import { lumyn } from '@lumyn/webdriverio/api';
import { shop } from '../pages/shop.page.ts';

// Page objects, real requests, a mocked one, metadata, a retry, a test that leaves itself out and two tests with
// the same title. This spec is TypeScript; the others are JavaScript.
describe('Shop @shop', () => {
  beforeEach(async function openTheShop() {
    await shop.open();
  });

  it('loads the products from the API @smoke', async () => {
    await shop.loadProducts();
    await expect($('#products li:first-child')).toHaveText(expect.stringContaining('Notebook'));
  });

  it('adds a product', async () => {
    await shop.loadProducts();
    await shop.add('Notebook');
    await shop.expectCount(1);
  });

  // The same title as the test above, on purpose: the report has to keep both.
  it('adds a product', async () => {
    await shop.loadProducts();
    await shop.add('Pen');
    await shop.add('Mug');
    await shop.expectCount(2);
  });

  it('calculates the total with metadata, a step and an attachment', async () => {
    lumyn.meta({
      severity: 'critical',
      owner: 'Ana Souza',
      epic: 'Shop',
      feature: 'Cart',
      story: 'Totals',
      parameters: { products: ['Notebook', 'Pen'] },
    });
    await shop.loadProducts();
    await lumyn.step('add the products', async () => {
      await shop.add('Notebook');
      await shop.add('Pen');
    });
    lumyn.attach('cart', { items: ['Notebook', 'Pen'], expectedTotal: '25.40' });
    await shop.expectTotal('25.40');
  });

  it('fails inside a page object, on purpose', async () => {
    await shop.loadProducts();
    await shop.add('Backpack');
    // The shop says 49.00: the assertion that fails is in pages/shop.page.ts.
    await shop.expectTotal('59.00');
  });

  it('places an order with a POST request', async () => {
    await shop.loadProducts();
    await shop.add('Mug');
    await $('#order').click();
    await expect($('#order-message')).toHaveText('Order 1042 placed');
  });

  it('tells the user when the stock service answers 500', async () => {
    await $('#stock').click();
    await expect($('#stock-message')).toHaveText('The stock is not available right now');
  });

  it('answers a request itself with a mock', async () => {
    const recommendations = await browser.mock('**/api/recommendations');
    recommendations.respond(['written by the test']);
    await $('#recommend').click();
    await expect($$('#recommendations li')).toBeElementsArrayOfSize(1);
    await expect($('#recommendations li')).toHaveText('written by the test');
    await recommendations.restore();
  });

  it('passes on its second attempt', async function () {
    this.retries(1);
    await shop.loadProducts();
    await shop.add('Pen');
    // Wrong on the first attempt, right on the retry.
    const attempt = (this.test as unknown as { currentRetry(): number }).currentRetry();
    await shop.expectTotal(attempt === 0 ? '6.00' : '5.50');
  });

  it('leaves itself out after it started', async function () {
    await shop.loadProducts();
    // The products are on the page; what comes next is not ready to be tested.
    this.skip();
  });

  it.skip('is not written yet', async () => {});
});
