import { describe, expect, it } from 'vitest';
import { run } from './run.js';

const shipping = (total) => (total >= 100 ? 0 : 12);
const order = (items) => ({ items, total: items.reduce((sum, item) => sum + item.price, 0) });

describe('checkout', () => {
  it('has free shipping from 100', () => {
    expect(shipping(100)).toBe(0);
    expect(shipping(99)).toBe(12);
  });

  it('creates an order with its total', () => {
    expect(order([{ price: 40 }, { price: 60 }]).total).toBe(100);
  });

  it('applies the coupon WELCOME10', () => {
    // Fails on every 3rd run, with a total that changes, so the history shows the same test with different errors.
    const total = run % 3 === 0 ? 100 - (run % 2 === 0 ? 5 : 0) : 90;
    expect(total).toBe(90);
  });
});
