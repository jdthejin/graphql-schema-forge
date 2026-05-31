# Contributing to GraphQL Schema Forge

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/graphql-schema-forge.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Building

```bash
npm run build
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/parser.test.ts
```

## Code Style

We use ESLint and TypeScript strict mode. Run linting before committing:

```bash
npm run lint
```

## Commit Messages

Follow conventional commits format:

- `feat: add new feature`
- `fix: bug fix`
- `docs: documentation changes`
- `test: add or update tests`
- `refactor: code refactoring`
- `chore: maintenance tasks`

## Pull Request Process

1. Update tests for your changes
2. Ensure all tests pass
3. Update documentation if needed
4. Create a pull request with a clear description
5. Link any related issues

## Adding New Language Support

To add support for a new target language:

1. Add language to `GeneratorOptions` type in `src/generator/resolver-generator.ts`
2. Implement generator method (e.g., `generateRust()`)
3. Add type mapping method (e.g., `mapTypeToRust()`)
4. Add tests in `tests/generator.test.ts`
5. Update README with language support

## Adding New Validation Rules

To add a new validation rule:

1. Add validation method to `SchemaValidator` class
2. Call method from `validate()` function
3. Add error/warning type to interfaces
4. Add tests in `tests/validator.test.ts`
5. Document the rule in README

## Project Structure

```
src/
├── parser/           # GraphQL SDL parser
├── validator/        # Schema validation engine
├── generator/        # Code generator for multiple languages
├── differ/           # Schema diff engine
├── mock/             # Mock data generator
├── analyzer/         # Performance analyzer
├── designer/         # Visual designer (future)
└── cli/              # CLI interface
```

## Questions?

Open an issue for questions or discussions.
