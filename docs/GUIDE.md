# User Guide

## Installation

```bash
npm install -g graphql-schema-forge
```

## Quick Start

1. Create a schema file
2. Validate: `graphql-forge validate schema.graphql`
3. Generate resolvers: `graphql-forge generate schema.graphql --lang typescript`
4. Generate mocks: `graphql-forge mock schema.graphql --count 100`

## CLI Commands

- `validate` - Validate schema
- `generate` - Generate resolvers
- `diff` - Compare schemas
- `mock` - Generate mock data
- `design` - Start visual designer

## Configuration

Create `.graphql-forge.json` for project defaults.

## Best Practices

1. Use descriptive type and field names
2. Add descriptions to all types and fields
3. Validate schemas before deployment
4. Use semantic versioning for schema changes
5. Generate mock data for testing
