import { ParsedSchema, FieldDefinition } from '../parser/schema-parser';

export class TestGenerator {
  generateTests(schema: ParsedSchema, language: 'typescript' | 'javascript'): string {
    if (language === 'typescript') {
      return this.generateTypeScriptTests(schema);
    } else {
      return this.generateJavaScriptTests(schema);
    }
  }

  private generateTypeScriptTests(schema: ParsedSchema): string {
    let code = `import { resolvers } from './resolvers';\n\n`;
    code += `describe('Resolvers', () => {\n`;

    if (schema.queries.length > 0) {
      code += `  describe('Query', () => {\n`;
      for (const query of schema.queries) {
        code += this.generateQueryTest(query);
      }
      code += `  });\n\n`;
    }

    if (schema.mutations.length > 0) {
      code += `  describe('Mutation', () => {\n`;
      for (const mutation of schema.mutations) {
        code += this.generateMutationTest(mutation);
      }
      code += `  });\n\n`;
    }

    code += `});\n`;
    return code;
  }

  private generateQueryTest(query: FieldDefinition): string {
    let code = `    test('${query.name} returns data', async () => {\n`;
    code += `      const result = await resolvers.Query.${query.name}(\n`;
    code += `        {},\n`;
    code += `        ${query.args.length > 0 ? `{ ${query.args.map(a => `${a.name}: 'test'`).join(', ')} }` : '{}'},\n`;
    code += `        { db: mockDb },\n`;
    code += `        {} as any\n`;
    code += `      );\n`;
    code += `      expect(result).toBeDefined();\n`;
    code += `    });\n\n`;
    return code;
  }

  private generateMutationTest(mutation: FieldDefinition): string {
    let code = `    test('${mutation.name} creates/updates data', async () => {\n`;
    code += `      const result = await resolvers.Mutation.${mutation.name}(\n`;
    code += `        {},\n`;
    code += `        ${mutation.args.length > 0 ? `{ ${mutation.args.map(a => `${a.name}: 'test'`).join(', ')} }` : '{}'},\n`;
    code += `        { db: mockDb },\n`;
    code += `        {} as any\n`;
    code += `      );\n`;
    code += `      expect(result).toBeDefined();\n`;
    code += `    });\n\n`;
    return code;
  }

  private generateJavaScriptTests(schema: ParsedSchema): string {
    let code = `const { resolvers } = require('./resolvers');\n\n`;
    code += `describe('Resolvers', () => {\n`;

    if (schema.queries.length > 0) {
      code += `  describe('Query', () => {\n`;
      for (const query of schema.queries) {
        code += this.generateQueryTest(query);
      }
      code += `  });\n\n`;
    }

    code += `});\n`;
    return code;
  }
}
