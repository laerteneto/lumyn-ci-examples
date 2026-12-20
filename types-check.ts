// Not a test: `tsc --noEmit` reads this file to check the types that @lumyn/vitest ships.
import { lumyn } from '@lumyn/vitest/api';

lumyn.meta({ severity: 'critical', owner: 'Ana Souza', feature: 'Cart' });
// @ts-expect-error a severity is one of blocker, critical, normal, minor and trivial
lumyn.meta({ severity: 'nonsense' });

export const cart: Promise<string[]> = Promise.resolve(lumyn.step('add the products', () => ['Notebook', 'Pen']));
