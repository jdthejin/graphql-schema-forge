import { ParsedSchema, TypeDefinition, FieldDefinition } from '../parser/schema-parser';

export interface SchemaDiff {
  breaking: Change[];
  nonBreaking: Change[];
  deprecated: Change[];
}

export interface Change {
  type: string;
  path: string;
  description: string;
  oldValue?: any;
  newValue?: any;
}

export class SchemaDiffer {
  diff(oldSchema: ParsedSchema, newSchema: ParsedSchema): SchemaDiff {
    const breaking: Change[] = [];
    const nonBreaking: Change[] = [];
    const deprecated: Change[] = [];

    this.diffTypes(oldSchema, newSchema, breaking, nonBreaking);
    this.diffQueries(oldSchema, newSchema, breaking, nonBreaking);
    this.diffMutations(oldSchema, newSchema, breaking, nonBreaking);
    this.detectDeprecations(oldSchema, newSchema, deprecated);

    return { breaking, nonBreaking, deprecated };
  }

  private diffTypes(old: ParsedSchema, new_: ParsedSchema, breaking: Change[], nonBreaking: Change[]): void {
    const oldTypes = new Map(old.types.map(t => [t.name, t]));
    const newTypes = new Map(new_.types.map(t => [t.name, t]));

    for (const [name, oldType] of oldTypes) {
      if (!newTypes.has(name)) {
        breaking.push({
          type: 'type_removed',
          path: name,
          description: `Type ${name} was removed`,
          oldValue: oldType
        });
      } else {
        this.diffTypeFields(oldType, newTypes.get(name)!, breaking, nonBreaking);
      }
    }

    for (const [name, newType] of newTypes) {
      if (!oldTypes.has(name)) {
        nonBreaking.push({
          type: 'type_added',
          path: name,
          description: `Type ${name} was added`,
          newValue: newType
        });
      }
    }
  }

  private diffTypeFields(oldType: TypeDefinition, newType: TypeDefinition, breaking: Change[], nonBreaking: Change[]): void {
    const oldFields = new Map(oldType.fields.map(f => [f.name, f]));
    const newFields = new Map(newType.fields.map(f => [f.name, f]));

    for (const [name, oldField] of oldFields) {
      if (!newFields.has(name)) {
        breaking.push({
          type: 'field_removed',
          path: `${oldType.name}.${name}`,
          description: `Field ${name} was removed from ${oldType.name}`,
          oldValue: oldField
        });
      } else {
        this.diffField(oldType.name, oldField, newFields.get(name)!, breaking, nonBreaking);
      }
    }

    for (const [name, newField] of newFields) {
      if (!oldFields.has(name)) {
        nonBreaking.push({
          type: 'field_added',
          path: `${newType.name}.${name}`,
          description: `Field ${name} was added to ${newType.name}`,
          newValue: newField
        });
      }
    }
  }

  private diffField(typeName: string, oldField: FieldDefinition, newField: FieldDefinition, breaking: Change[], nonBreaking: Change[]): void {
    if (oldField.type !== newField.type) {
      breaking.push({
        type: 'field_type_changed',
        path: `${typeName}.${oldField.name}`,
        description: `Field type changed from ${oldField.type} to ${newField.type}`,
        oldValue: oldField.type,
        newValue: newField.type
      });
    }

    if (oldField.nullable && !newField.nullable) {
      breaking.push({
        type: 'field_made_non_nullable',
        path: `${typeName}.${oldField.name}`,
        description: `Field ${oldField.name} is now non-nullable`,
        oldValue: oldField.nullable,
        newValue: newField.nullable
      });
    }

    if (!oldField.nullable && newField.nullable) {
      nonBreaking.push({
        type: 'field_made_nullable',
        path: `${typeName}.${oldField.name}`,
        description: `Field ${oldField.name} is now nullable`,
        oldValue: oldField.nullable,
        newValue: newField.nullable
      });
    }

    this.diffArguments(typeName, oldField, newField, breaking, nonBreaking);
  }

  private diffArguments(typeName: string, oldField: FieldDefinition, newField: FieldDefinition, breaking: Change[], nonBreaking: Change[]): void {
    const oldArgs = new Map(oldField.args.map(a => [a.name, a]));
    const newArgs = new Map(newField.args.map(a => [a.name, a]));

    for (const [name, oldArg] of oldArgs) {
      if (!newArgs.has(name)) {
        breaking.push({
          type: 'argument_removed',
          path: `${typeName}.${oldField.name}(${name})`,
          description: `Argument ${name} was removed`,
          oldValue: oldArg
        });
      }
    }

    for (const [name, newArg] of newArgs) {
      if (!oldArgs.has(name)) {
        if (!newArg.nullable && !newArg.defaultValue) {
          breaking.push({
            type: 'required_argument_added',
            path: `${typeName}.${oldField.name}(${name})`,
            description: `Required argument ${name} was added`,
            newValue: newArg
          });
        } else {
          nonBreaking.push({
            type: 'optional_argument_added',
            path: `${typeName}.${oldField.name}(${name})`,
            description: `Optional argument ${name} was added`,
            newValue: newArg
          });
        }
      }
    }
  }

  private diffQueries(old: ParsedSchema, new_: ParsedSchema, breaking: Change[], nonBreaking: Change[]): void {
    const oldQueries = new Map(old.queries.map(q => [q.name, q]));
    const newQueries = new Map(new_.queries.map(q => [q.name, q]));

    for (const [name, oldQuery] of oldQueries) {
      if (!newQueries.has(name)) {
        breaking.push({
          type: 'query_removed',
          path: `Query.${name}`,
          description: `Query ${name} was removed`,
          oldValue: oldQuery
        });
      }
    }

    for (const [name, newQuery] of newQueries) {
      if (!oldQueries.has(name)) {
        nonBreaking.push({
          type: 'query_added',
          path: `Query.${name}`,
          description: `Query ${name} was added`,
          newValue: newQuery
        });
      }
    }
  }

  private diffMutations(old: ParsedSchema, new_: ParsedSchema, breaking: Change[], nonBreaking: Change[]): void {
    const oldMutations = new Map(old.mutations.map(m => [m.name, m]));
    const newMutations = new Map(new_.mutations.map(m => [m.name, m]));

    for (const [name, oldMutation] of oldMutations) {
      if (!newMutations.has(name)) {
        breaking.push({
          type: 'mutation_removed',
          path: `Mutation.${name}`,
          description: `Mutation ${name} was removed`,
          oldValue: oldMutation
        });
      }
    }

    for (const [name, newMutation] of newMutations) {
      if (!oldMutations.has(name)) {
        nonBreaking.push({
          type: 'mutation_added',
          path: `Mutation.${name}`,
          description: `Mutation ${name} was added`,
          newValue: newMutation
        });
      }
    }
  }

  private detectDeprecations(old: ParsedSchema, new_: ParsedSchema, deprecated: Change[]): void {
    const newTypes = new Map(new_.types.map(t => [t.name, t]));

    for (const oldType of old.types) {
      const newType = newTypes.get(oldType.name);
      if (!newType) continue;

      const oldFields = new Map(oldType.fields.map(f => [f.name, f]));
      
      for (const newField of newType.fields) {
        const oldField = oldFields.get(newField.name);
        if (oldField && !oldField.deprecated && newField.deprecated) {
          deprecated.push({
            type: 'field_deprecated',
            path: `${oldType.name}.${newField.name}`,
            description: `Field ${newField.name} was deprecated: ${newField.deprecationReason || 'No reason provided'}`,
            newValue: newField.deprecationReason
          });
        }
      }
    }
  }
}
