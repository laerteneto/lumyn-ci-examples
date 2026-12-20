const { lumyn } = require('@lumyn/jest/api');

const prices = { Notebook: 21.9, Pen: 3.5 };
const total = (items) => items.reduce((sum, name) => sum + prices[name], 0);

describe('Tiny Shop', () => {
  test('has an empty cart', () => {
    expect(total([])).toBe(0);
  });

  test('calculates the cart total @smoke', async () => {
    lumyn.meta({
      severity: 'critical',
      owner: 'Ana Souza',
      description: 'The total must be the sum of every item.',
      feature: 'Cart',
      parameters: { products: ['Notebook', 'Pen'] },
    });

    const cart = await lumyn.step('add the products', () => ['Notebook', 'Pen']);
    lumyn.attach('cart', { items: cart.length });
    lumyn.step('check the total', () => expect(total(cart)).toBeCloseTo(25.4));
  });

  test('does not know a product without a price', () => {
    expect(total(['Eraser'])).toBeNaN();
  });

  // Fails on purpose: the report needs a failure to show.
  test('gives a discount on the second item', () => {
    expect(total(['Notebook', 'Notebook']).toFixed(2)).toBe('39.42');
  });
});
