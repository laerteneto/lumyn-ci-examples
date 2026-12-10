import { describe, expect, it } from 'vitest';

const total = (items) => items.reduce((sum, item) => sum + item.price * item.qty, 0);

describe('cart', () => {
  it('adds up the items', () => {
    expect(total([{ price: 10, qty: 2 }, { price: 5, qty: 1 }])).toBe(25);
  });

  it('is zero when empty', () => {
    expect(total([])).toBe(0);
  });
});

describe('discount', () => {
  it('takes 10% off (fails on purpose, to check that a red run is still saved and published)', () => {
    expect(total([{ price: 100, qty: 1 }]) * 0.9).toBe(80);
  });
});
