// Not a test: `tsc --noEmit` reads this file to check the types that @lumyn/cypress ships.
import '@lumyn/cypress/support';

export function describeTest(): void {
  cy.lumyn({ severity: 'critical', owner: 'Ana Souza', feature: 'Cart' });
  // @ts-expect-error a severity is one of blocker, critical, normal, minor and trivial
  cy.lumyn({ severity: 'nonsense' });
}
