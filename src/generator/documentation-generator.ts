import { ParsedSchema, TypeDefinition, FieldDefinition } from '../parser/schema-parser';

export class DocumentationGenerator {
  generate(schema: ParsedSchema): string {
    let doc = `# GraphQL API Documentation\n\n`;
    doc += `## Types\n\n`;

    for (const type of schema.types) {
      if (type.name !== 'Query' && type.name !== 'Mutation' && type.name !== 'Subscription') {
        doc += this.generateTypeDoc(type);
      }
    }

    if (schema.queries.length > 0) {
      doc += `## Queries\n\n`;
      for (const query of schema.queries) {
        doc += this.generateFieldDoc('Query', query);
      }
    }

    if (schema.mutations.length > 0) {
      doc += `## Mutations\n\n`;
      for (const mutation of schema.mutations) {
        doc += this.generateFieldDoc('Mutation', mutation);
      }
    }

    return doc;
  }

  private generateTypeDoc(type: TypeDefinition): string {
    let doc = `### ${type.name}\n\n`;
    
    if (type.description) {
      doc += `${type.description}\n\n`;
    }

    doc += `**Fields:**\n\n`;
    for (const field of type.fields) {
      doc += `- \`${field.name}\`: ${field.type}${field.nullable ? '' : '!'}${field.list ? '[]' : ''}`;
      if (field.description) {
        doc += ` - ${field.description}`;
      }
      if (field.deprecated) {
        doc += ` **(deprecated${field.deprecationReason ? `: ${field.deprecationReason}` : ''})**`;
      }
      doc += `\n`;
    }

    doc += `\n`;
    return doc;
  }

  private generateFieldDoc(typeName: string, field: FieldDefinition): string {
    let doc = `### ${field.name}\n\n`;
    
    if (field.description) {
      doc += `${field.description}\n\n`;
    }

    if (field.args.length > 0) {
      doc += `**Arguments:**\n\n`;
      for (const arg of field.args) {
        doc += `- \`${arg.name}\`: ${arg.type}${arg.nullable ? '' : '!'}`;
        if (arg.description) {
          doc += ` - ${arg.description}`;
        }
        if (arg.defaultValue !== undefined) {
          doc += ` (default: ${JSON.stringify(arg.defaultValue)})`;
        }
        doc += `\n`;
      }
      doc += `\n`;
    }

    doc += `**Returns:** ${field.type}${field.nullable ? '' : '!'}${field.list ? '[]' : ''}\n\n`;

    if (field.deprecated) {
      doc += `**Deprecated:** ${field.deprecationReason || 'No reason provided'}\n\n`;
    }

    return doc;
  }
}
