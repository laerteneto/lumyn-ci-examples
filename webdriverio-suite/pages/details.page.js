import { $, browser, expect } from '@wdio/globals';

/**
 * The page a link of the shop opens in another tab. WebdriverIO 10 has no `switchWindow` in a WebDriver BiDi
 * session: a tab is a browsing context, and its commands are called on that object.
 */
export const details = {
  /** Clicks the link and gives the tab it opened. */
  async openFromShop() {
    await $('#details').click();
    return browser.waitUntil(async () =>
      (await browser.browsingContexts()).find((context) => context.url.endsWith('/details.html')),
    );
  },

  /** @param {WebdriverIO.BrowsingContext} tab */
  async expectDescription(tab, text) {
    await expect(tab.$('#description')).toHaveText(text);
  },
};
