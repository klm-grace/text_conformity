// ***********************************************************
// This support file is processed and loaded automatically before test files.
// ***********************************************************

// Import commands
import './commands';

// Configure Cypress
Cypress.on('uncaught:exception', (err) => {
  // Returning false here prevents Cypress from failing the test
  // only for non-critical errors
  if (err.message.includes('ResizeObserver')) {
    return false;
  }
  return true;
});
