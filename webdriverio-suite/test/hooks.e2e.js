import { $, browser, expect } from '@wdio/globals';

// Hooks at several levels, and each way one of them can fail. A failing `before` or `beforeEach` fails one test
// and leaves the others of its suite as not run; a failing `afterEach` fails the test it ran for.
describe('Hooks', () => {
  before(async () => {
    await browser.url('/');
    await expect($('h1')).toHaveText('Suite shop');
  });

  after(async () => {
    await browser.url('/details.html');
  });

  describe('that pass, at two levels', () => {
    beforeEach(async () => {
      await browser.url('/');
    });

    afterEach(async () => {
      await $('#count').getText();
    });

    it('runs after the outer and the inner hooks', async () => {
      await expect($('#count')).toHaveText('0');
    });

    describe('one level down', () => {
      beforeEach(async () => {
        await $('#load').click();
      });

      it('sees what both beforeEach hooks did', async () => {
        await expect($('#products li:first-child')).toBeExisting();
      });
    });
  });

  describe('with a named beforeEach that fails', () => {
    beforeEach(async function signIn() {
      await browser.url('/');
      // The shop has no sign-in form.
      await $('#sign-in').waitForExist({ timeout: 500 });
    });

    it('is the test the hook failed for', async () => {
      await expect($('h1')).toBeExisting();
    });

    it('never starts (first)', async () => {
      await expect($('h1')).toBeExisting();
    });

    it('never starts (second)', async () => {
      await expect($('h1')).toBeExisting();
    });
  });

  describe('with a before that fails and no test of its own', () => {
    before(async () => {
      await browser.url('/');
      await $('#admin').waitForExist({ timeout: 500 });
    });

    describe('users', () => {
      it('lists them', async () => {
        await expect($('h1')).toBeExisting();
      });

      it('removes one', async () => {
        await expect($('h1')).toBeExisting();
      });
    });

    describe('roles', () => {
      it('lists them', async () => {
        await expect($('h1')).toBeExisting();
      });
    });
  });

  describe('with an afterEach that fails', () => {
    afterEach(async () => {
      await $('#cleanup').waitForExist({ timeout: 500 });
    });

    it('passes, then its cleanup fails', async () => {
      await browser.url('/');
      await expect($('h1')).toHaveText('Suite shop');
    });
  });
});
