// ***********************************************
// Custom commands for E2E tests
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to analyze text
       * @example cy.analyzeText('Sample text')
       */
      analyzeText(text: string): Chainable<void>;

      /**
       * Custom command to wait for analysis to complete
       * @example cy.waitForAnalysis()
       */
      waitForAnalysis(): Chainable<void>;

      /**
       * Custom command to check if score is displayed
       * @example cy.checkScoreDisplayed(70)
       */
      checkScoreDisplayed(score: number): Chainable<void>;
    }
  }
}

Cypress.Commands.add('analyzeText', (text: string) => {
  cy.get('textarea#text-input').clear().type(text);
  cy.contains('button', 'Analyser').click();
});

Cypress.Commands.add('waitForAnalysis', () => {
  cy.contains('Résultat de l\'analyse', { timeout: 15000 }).should('be.visible');
});

Cypress.Commands.add('checkScoreDisplayed', (score: number) => {
  cy.get('.score-value').should('contain', score.toString());
});

export {};
