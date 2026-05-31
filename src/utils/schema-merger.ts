import { ParsedSchema, TypeDefinition } from '../parser/schema-parser';

export class SchemaMerger {
  merge(schemas: ParsedSchema[]): ParsedSchema {
    const mergedTypes = new Map<string, TypeDefinition>();
    const mergedQueries: any[] = [];
    const mergedMutations: any[] = [];
    const mergedSubscriptions: any[] = [];

    for (const schema of schemas) {
      for (const type of schema.types) {
        if (!mergedTypes.has(type.name)) {
          mergedTypes.set(type.name, type);
        }
      }
      mergedQueries.push(...schema.queries);
      mergedMutations.push(...schema.mutations);
      mergedSubscriptions.push(...schema.subscriptions);
    }

    return {
      types: Array.from(mergedTypes.values()),
      queries: mergedQueries,
      mutations: mergedMutations,
      subscriptions: mergedSubscriptions,
      directives: []
    };
  }
}
