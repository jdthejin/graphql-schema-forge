import { TypeDefinition, FieldDefinition, ArgumentDefinition } from '../parser/schema-parser';

export class SchemaBuilder {
  private types: TypeDefinition[] = [];

  addType(name: string, kind: TypeDefinition['kind'] = 'object'): SchemaBuilder {
    this.types.push({
      name,
      kind,
      fields: [],
      description: undefined
    });
    return this;
  }

  addField(typeName: string, field: Partial<FieldDefinition>): SchemaBuilder {
    const type = this.types.find(t => t.name === typeName);
    if (!type) {
      throw new Error(`Type ${typeName} not found`);
    }

    type.fields.push({
      name: field.name!,
      type: field.type!,
      args: field.args || [],
      nullable: field.nullable ?? true,
      list: field.list ?? false,
      description: field.description,
      deprecated: field.deprecated ?? false,
      deprecationReason: field.deprecationReason
    });

    return this;
  }

  addArgument(typeName: string, fieldName: string, arg: Partial<ArgumentDefinition>): SchemaBuilder {
    const type = this.types.find(t => t.name === typeName);
    if (!type) {
      throw new Error(`Type ${typeName} not found`);
    }

    const field = type.fields.find(f => f.name === fieldName);
    if (!field) {
      throw new Error(`Field ${fieldName} not found in type ${typeName}`);
    }

    field.args.push({
      name: arg.name!,
      type: arg.type!,
      nullable: arg.nullable ?? true,
      defaultValue: arg.defaultValue,
      description: arg.description
    });

    return this;
  }

  setDescription(typeName: string, description: string): SchemaBuilder {
    const type = this.types.find(t => t.name === typeName);
    if (type) {
      type.description = description;
    }
    return this;
  }

  setFieldDescription(typeName: string, fieldName: string, description: string): SchemaBuilder {
    const type = this.types.find(t => t.name === typeName);
    if (type) {
      const field = type.fields.find(f => f.name === fieldName);
      if (field) {
        field.description = description;
      }
    }
    return this;
  }

  deprecateField(typeName: string, fieldName: string, reason?: string): SchemaBuilder {
    const type = this.types.find(t => t.name === typeName);
    if (type) {
      const field = type.fields.find(f => f.name === fieldName);
      if (field) {
        field.deprecated = true;
        field.deprecationReason = reason;
      }
    }
    return this;
  }

  build(): TypeDefinition[] {
    return this.types;
  }
}
