import { $, $$, browser, expect } from '@wdio/globals';

/** The shop, as the tests use it. A failure inside one of these methods has its code frame in this file. */
export class ShopPage {
  async open(): Promise<void> {
    await browser.url('/');
  }

  async loadProducts(): Promise<void> {
    await $('#load').click();
    await expect($$('#products li')).toBeElementsArrayOfSize(4);
  }

  async add(name: string): Promise<void> {
    await $(`button=Add ${name}`).click();
  }

  async expectTotal(total: string): Promise<void> {
    await expect($('#total')).toHaveText(total);
  }

  async expectCount(count: number): Promise<void> {
    await expect($('#count')).toHaveText(String(count));
  }
}

export const shop = new ShopPage();
