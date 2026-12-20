import { lumyn } from '@lumyn/webdriverio/api';

// The page is a file of this repository, opened without a server.
const page = new URL('../../page/index.html', import.meta.url).href;

describe('Tiny Shop', () => {
  beforeEach(async () => {
    await browser.url(page);
  });

  it('shows an empty cart', async () => {
    await expect(browser).toHaveTitle('Tiny Shop');
    await expect($('#cart-count')).toHaveText('0');
    await expect($('#cart-total')).toHaveText('0.00');
  });

  it('calculates the cart total @smoke', async () => {
    lumyn.meta({
      severity: 'critical',
      owner: 'Ana Souza',
      description: 'The total must be the sum of every item.',
      feature: 'Cart',
      parameters: { products: ['Notebook', 'Pen'] },
    });

    await lumyn.step('add the products', async () => {
      await $('button[data-name="Notebook"]').click();
      await $('button[data-name="Pen"]').click();
    });

    lumyn.attach('cart', { items: 2 });
    await expect($('#cart-count')).toHaveText('2');
    await expect($('#cart-total')).toHaveText('25.40');
  });

  it('tells that a coupon is not valid', async () => {
    await $('#coupon').setValue('FREE100');
    await $('#apply-coupon').click(); // the page logs a console error here
    await expect($('#coupon-message')).toHaveText('This coupon is not valid.');
  });

  // Fails on purpose: the report needs a failure to show the screenshot and the replay.
  it('gives a discount on the second item', async () => {
    await $('button[data-name="Notebook"]').click();
    await $('button[data-name="Notebook"]').click();
    await expect($('#cart-total')).toHaveText('39.42');
  });
});
