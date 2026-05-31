# GraphQL Schema Forge

Visual GraphQL schema designer and code generator with real-time validation, multi-language SDL export, and automatic resolver scaffolding.

## Features

- **Visual Schema Designer**: Drag and drop interface for building GraphQL schemas
- **Real-time Validation**: Instant feedback on schema correctness
- **Multi-language Code Generation**: TypeScript, JavaScript, Python, Go, Java resolvers
- **SDL Import/Export**: Load existing schemas and export to GraphQL SDL
- **Resolver Scaffolding**: Auto-generate resolver templates with type safety
- **Schema Diffing**: Compare schema versions and detect breaking changes
- **Documentation Generator**: Auto-generate API docs from schema
- **Mock Data Generator**: Create realistic test data from schema definitions
- **Schema Stitching**: Combine multiple schemas into federated graph
- **Performance Analysis**: Query complexity analysis and optimization suggestions

## Installation

```bash
npm install -g graphql-schema-forge
```

## Quick Start

### CLI Usage

```bash
# Start visual designer
graphql-forge design

# Generate resolvers from schema
graphql-forge generate schema.graphql --lang typescript --output ./resolvers

# Validate schema
graphql-forge validate schema.graphql

# Generate mock data
graphql-forge mock schema.graphql --count 100

# Compare schemas
graphql-forge diff old-schema.graphql new-schema.graphql
```

### Programmatic API

```javascript
const { SchemaForge } = require('graphql-schema-forge');

const forge = new SchemaForge();

// Load schema
const schema = forge.loadSchema('./schema.graphql');

// Generate resolvers
const resolvers = forge.generateResolvers(schema, {
  language: 'typescript',
  framework: 'apollo'
});

// Validate
const validation = forge.validate(schema);
console.log(validation.errors);
```

## Visual Designer

Start the web-based designer:

```bash
graphql-forge design --port 3000
```

Features:
- Drag and drop type creation
- Visual relationship mapping
- Real-time SDL preview
- Undo/redo support
- Export to multiple formats

## Code Generation

Generate production-ready resolvers:

```bash
# TypeScript + Apollo Server
graphql-forge generate schema.graphql --lang typescript --framework apollo

# Python + Graphene
graphql-forge generate schema.graphql --lang python --framework graphene

# Go + gqlgen
graphql-forge generate schema.graphql --lang go --framework gqlgen
```

Supported languages:
- TypeScript
- JavaScript
- Python
- Go
- Java
- Rust
- C#

Supported frameworks:
- Apollo Server
- GraphQL Yoga
- Graphene
- gqlgen
- graphql-java
- Juniper
- Hot Chocolate

## Schema Validation

Comprehensive validation rules:
- Type consistency
- Circular reference detection
- Naming convention checks
- Deprecated field usage
- Query complexity limits
- Schema composition rules

## Mock Data Generation

Generate realistic test data:

```bash
graphql-forge mock schema.graphql --count 1000 --format json
```

Features:
- Faker.js integration for realistic data
- Custom data generators
- Relationship preservation
- Configurable data distributions

## Schema Diffing

Compare schema versions:

```bash
graphql-forge diff v1-schema.graphql v2-schema.graphql --format markdown
```

Detects:
- Breaking changes
- Deprecated fields
- New types and fields
- Modified arguments
- Changed return types

## Performance Analysis

Analyze query complexity:

```bash
graphql-forge analyze schema.graphql --queries queries.graphql
```

Provides:
- Query complexity scores
- N+1 query detection
- Optimization suggestions
- Caching recommendations

## Configuration

Create `.graphql-forge.json`:

```json
{
  "validation": {
    "maxDepth": 10,
    "maxComplexity": 1000,
    "enforceNamingConventions": true
  },
  "generation": {
    "defaultLanguage": "typescript",
    "defaultFramework": "apollo",
    "includeTests": true
  },
  "mock": {
    "locale": "en",
    "seed": 12345
  }
}
```

## Examples

### Basic Schema Design

```graphql
type User {
  id: ID!
  name: String!
  email: String!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  content: String!
  author: User!
  published: Boolean!
}

type Query {
  users: [User!]!
  user(id: ID!): User
  posts(limit: Int): [Post!]!
}

type Mutation {
  createUser(name: String!, email: String!): User!
  createPost(title: String!, content: String!, authorId: ID!): Post!
}
```

### Generated TypeScript Resolvers

```typescript
import { GraphQLResolveInfo } from 'graphql';

export const resolvers = {
  Query: {
    users: async (parent, args, context, info) => {
      // TODO: Implement users query
      return context.db.users.findMany();
    },
    user: async (parent, { id }, context, info) => {
      // TODO: Implement user query
      return context.db.users.findUnique({ where: { id } });
    }
  },
  Mutation: {
    createUser: async (parent, { name, email }, context, info) => {
      // TODO: Implement createUser mutation
      return context.db.users.create({ data: { name, email } });
    }
  },
  User: {
    posts: async (parent, args, context, info) => {
      // TODO: Implement User.posts resolver
      return context.db.posts.findMany({ where: { authorId: parent.id } });
    }
  }
};
```

## Architecture

```
src/
├── designer/         # Visual schema designer
├── parser/           # GraphQL SDL parser
├── validator/        # Schema validation engine
├── generator/        # Code generator
├── differ/           # Schema diff engine
├── mock/             # Mock data generator
├── analyzer/         # Performance analyzer
└── cli/              # CLI interface
```

## Contributing

Contributions welcome! See CONTRIBUTING.md for guidelines.

## License

MIT License - see LICENSE file for details.

## Support

- GitHub Issues: https://github.com/jdthejin/graphql-schema-forge/issues
- Documentation: https://graphql-schema-forge.dev
- Discord: https://discord.gg/graphql-forge

## Roadmap

- [ ] Federation v2 support
- [ ] Real-time collaboration
- [ ] Schema versioning system
- [ ] Cloud-hosted designer
- [ ] AI-powered schema suggestions
- [ ] Integration with popular ORMs
- [ ] Schema marketplace
