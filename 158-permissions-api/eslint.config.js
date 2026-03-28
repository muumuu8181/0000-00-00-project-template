const globals = require('globals');
const pluginJs = require('@eslint/js');
const tseslint = require('typescript-eslint');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = [
  {files: ["**/*.{js,mjs,cjs,ts}"]},
  {languageOptions: { globals: globals.node }},
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
      rules: {
          '@typescript-eslint/no-explicit-any': 'off',
          'no-unused-vars': 'off',
          '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]
      }
  },
  {
      ignores: ["dist/", "node_modules/", "coverage/"]
  }
];
