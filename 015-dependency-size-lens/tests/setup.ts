
/* eslint-disable @typescript-eslint/no-require-imports */
const moduleAlias = require('module-alias');
const path = require('path');

// Register the 'vscode' module alias to point to the mock implementation
// require resolve logic will handle .js or .ts extension
moduleAlias.addAlias('vscode', path.join(__dirname, 'mocks/vscode'));
