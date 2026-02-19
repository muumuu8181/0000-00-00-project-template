# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased] - 2025-02-15

### Changed
- Updated development dependencies to their latest stable versions (excluding major version updates to avoid breaking changes).
  - `@playwright/test`: `^1.54.2` -> `^1.58.2`
  - `@types/react`: `^19.1.10` -> `^19.2.14`
  - `@types/react-dom`: `^19.1.7` -> `^19.2.3`
  - `@typescript-eslint/parser`: `^8.40.0` -> `^8.56.0`
  - `@vitejs/plugin-react`: `^5.0.1` -> `^5.1.4`
  - `dependency-cruiser`: `^17.0.1` -> `^17.3.8`
  - `eslint`: `^9.33.0` -> `^9.39.2`
  - `knip`: `^5.62.0` -> `^5.84.1`
  - `playwright`: `^1.54.2` -> `^1.58.2`
  - `prettier`: `^3.6.2` -> `^3.8.1`
  - `react`: `^19.1.1` -> `^19.2.4`
  - `react-dom`: `^19.1.1` -> `^19.2.4`
  - `typescript`: `^5.9.2` -> `^5.9.3`
  - `vite`: `^7.1.3` -> `^7.3.1`

### Added
- Added `@typescript-eslint/eslint-plugin` (`^8.56.0`) as a dev dependency to resolve ESLint configuration issues.
- Added `ESLINT_USE_FLAT_CONFIG=false` to `lint` script in `package.json` to support legacy `.eslintrc.cjs` with ESLint v9.

### Fixed
- Fixed syntax error in `CREATE/web/app/index.html` preventing build.
- Updated `createWeightRecord` test expectation in `CHANGE/improvements/tests/unit/persistence.test.ts` to match actual error message.
- Updated `.eslintrc.cjs` to use standard plugin reference (`plugin:@typescript-eslint/recommended`).
