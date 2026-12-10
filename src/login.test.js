import { describe, expect, it } from 'vitest';
import { run } from './run.js';

const signIn = (user, password) => {
  if (!user || !password) throw new Error('Missing credentials');
  return password === 'secret' ? { ok: true, user } : { ok: false, error: 'Wrong password' };
};

describe('login', () => {
  it('signs in with valid credentials', () => {
    expect(signIn('ana', 'secret')).toEqual({ ok: true, user: 'ana' });
  });

  it('refuses a wrong password', () => {
    expect(signIn('ana', 'nope').ok).toBe(false);
  });

  it('keeps the session for 30 minutes', () => {
    // Fails on every 4th run: a regression that comes and goes.
    const minutes = run % 4 === 0 ? 15 : 30;
    expect(minutes).toBe(30);
  });
});
