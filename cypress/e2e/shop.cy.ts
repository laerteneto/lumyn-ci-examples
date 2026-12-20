describe('Tiny Shop', () => {
  beforeEach(() => {
    cy.visit('page/index.html');
  });

  it('shows an empty cart', () => {
    cy.title().should('eq', 'Tiny Shop');
    cy.get('#cart-count').should('have.text', '0');
    cy.get('#cart-total').should('have.text', '0.00');
  });

  it('calculates the cart total @smoke', () => {
    cy.lumyn({
      severity: 'critical',
      owner: 'Ana Souza',
      description: 'The total must be the sum of every item.',
      feature: 'Cart',
      parameters: { products: ['Notebook', 'Pen'] },
    });

    cy.lumynStep('add the products', () => {
      cy.get('button[data-name="Notebook"]').click();
      cy.get('button[data-name="Pen"]').click();
    });

    cy.lumynAttach('cart', { items: 2 });
    cy.get('#cart-count').should('have.text', '2');
    cy.get('#cart-total').should('have.text', '25.40');
  });

  it('tells that a coupon is not valid', () => {
    cy.get('#coupon').type('FREE100');
    cy.get('#apply-coupon').click(); // the page logs a console error here
    cy.get('#coupon-message').should('have.text', 'This coupon is not valid.');
  });

  // Fails on purpose: the report needs a failure to show the screenshot and the replay.
  it('gives a discount on the second item', () => {
    cy.get('button[data-name="Notebook"]').click();
    cy.get('button[data-name="Notebook"]').click();
    cy.get('#cart-total').should('have.text', '39.42');
  });
});
