import { ParsedSchema } from '../parser/schema-parser';

export class SchemaStitching {
  stitch(schemas: ParsedSchema[]): string {
    let stitched = '';

    const allTypes = new Map<string, any>();
    const queries: any[] = [];
    const mutations: any[] = [];

    for (const schema of schemas) {
      for (const type of schema.types) {
        if (!allTypes.has(type.name)) {
          allTypes.set(type.name, type);
        }
      }
      queries.push(...schema.queries);
      mutations.push(...schema.mutations);
    }

    for (const type of allTypes.values()) {
      stitched += `type ${type.name} {\n`;
      for (const field of type.fields) {
        stitched += `  ${field.name}: ${field.type}\n`;
      }
      stitched += `}\n\n`;
    }

    if (queries.length > 0) {
      stitched += `type Query {\n`;
      for (const query of queries) {
        stitched += `  ${query.name}: ${query.type}\n`;
      }
      stitched += `}\n\n`;
    }

    if (mutations.length > 0) {
      stitched += `type Mutation {\n`;
      for (const mutation of mutations) {
        stitched += `  ${mutation.name}: ${mutation.type}\n`;
      }
      stitched += `}\n\n`;
    }

    return stitched;
  }
}
