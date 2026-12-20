import { $, expect } from '@wdio/globals';
import { lumyn } from '@lumyn/webdriverio/api';
import { shop } from '../pages/shop.page.ts';

// Volume: the same two checks for every product and for a few carts, written from data.
const PRODUCTS = [
  { name: 'Notebook', price: '19.90' },
  { name: 'Pen', price: '5.50' },
  { name: 'Backpack', price: '49.00' },
  { name: 'Mug', price: '12.00' },
];

const CARTS = [
  { items: ['Notebook', 'Pen'], total: '25.40' },
  { items: ['Backpack', 'Mug'], total: '61.00' },
  { items: ['Pen', 'Pen', 'Pen'], total: '16.50' },
  { items: ['Notebook', 'Pen', 'Backpack', 'Mug'], total: '86.40' },
  // Wrong on purpose: the shop says 31.90.
  { items: ['Notebook', 'Mug'], total: '30.90' },
];

describe('Catalog @catalog', () => {
  beforeEach(async () => {
    await shop.open();
    await shop.loadProducts();
  });

  for (const product of PRODUCTS) {
    describe(product.name, () => {
      it(`is listed with a button of its own (${product.name})`, async () => {
        await expect($(`button=Add ${product.name}`)).toBeDisplayed();
      });

      it(`costs ${product.price} alone in the cart`, async () => {
        lumyn.meta({ feature: 'Catalog', parameters: { product: product.name, price: product.price } });
        await shop.add(product.name);
        await shop.expectCount(1);
        await shop.expectTotal(product.price);
      });
    });
  }

  describe('Carts', () => {
    for (const cart of CARTS) {
      it(`adds up ${cart.items.join(' + ')}`, async () => {
        lumyn.meta({ feature: 'Cart', parameters: { items: cart.items, total: cart.total } });
        await lumyn.step('fill the cart', async () => {
          for (const item of cart.items) await shop.add(item);
        });
        await shop.expectCount(cart.items.length);
        await shop.expectTotal(cart.total);
      });
    }
  });
});
