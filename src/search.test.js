import { describe, expect, it } from 'vitest';
import { run, sleep } from './run.js';

const products = ['red shirt', 'blue shirt', 'green hat', 'blue jeans'];
const search = (term) => products.filter((name) => name.includes(term));

let attempts = 0;

describe('search', () => {
  it('finds products by word', () => {
    expect(search('blue')).toEqual(['blue shirt', 'blue jeans']);
  });

  it('returns nothing for an unknown word', () => {
    expect(search('shoes')).toEqual([]);
  });

  it('answers before the timeout (flaky on odd runs)', async () => {
    // On odd runs the first attempt fails and the retry passes, so the report marks the test as flaky.
    attempts += 1;
    await sleep(20);
    if (run % 2 === 1 && attempts === 1) throw new Error('Search took too long: no answer after 200 ms');
    expect(search('hat')).toHaveLength(1);
  });

  it('builds the index (gets slower on later runs)', async () => {
    await sleep(30 + (run % 6) * 40);
    expect(products).toHaveLength(4);
  });
});
