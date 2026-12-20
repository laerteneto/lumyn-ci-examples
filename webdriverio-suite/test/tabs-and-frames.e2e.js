import { $, browser, expect } from '@wdio/globals';
import { details } from '../pages/details.page.js';

// A second tab and an iframe, the WebdriverIO 10 way: each is a browsing context with commands of its own, and
// nothing "switches" the session. The steps have to keep the commands run on those objects too.
describe('Tabs and frames', () => {
  /** @type {WebdriverIO.BrowsingContext} */
  let page;

  beforeEach(async () => {
    page = await browser.url('/');
  });

  it('reads a page opened in another tab and comes back', async () => {
    const tab = await details.openFromShop();
    await details.expectDescription(tab, 'A notebook with 200 pages.');
    await tab.closeWindow();
    await expect($('h1')).toHaveText('Suite shop');
  });

  it('fails in the other tab, on purpose', async () => {
    const tab = await details.openFromShop();
    try {
      // The description says 200 pages.
      await details.expectDescription(tab, 'A notebook with 300 pages.');
    } finally {
      await tab.closeWindow();
    }
  });

  it('clicks a button inside an iframe', async () => {
    const frame = await page.frame('#newsletter');
    await frame.$('#subscribe').click();
    await expect(frame.$('#subscribed')).toHaveText('Subscribed');
    await expect($('h1')).toHaveText('Suite shop');
  });

  it('looks for something the iframe does not have, on purpose', async () => {
    const frame = await page.frame('#newsletter');
    await frame.$('#unsubscribe').click();
  });
});
