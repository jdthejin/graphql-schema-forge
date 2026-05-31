import { ParsedSchema, TypeDefinition, FieldDefinition } from '../parser/schema-parser';

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  type: string;
  message: string;
  location?: string;
}

export interface ValidationWarning {
  type: string;
  message: string;
  location?: string;
}

export class SchemaValidator {
  validate(schema: ParsedSchema): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    this.validateTypeNames(schema, errors);
    this.validateFieldNames(schema, errors);
    this.validateCircularReferences(schema, errors);
    this.validateTypeReferences(schema, errors);
    this.validateNamingConventions(schema, warnings);
    this.validateDeprecations(schema, warnings);
    this.validateComplexity(schema, warnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  private validateTypeNames(schema: ParsedSchema, errors: ValidationError[]): void {
    const typeNames = new Set<string>();
    
    for (const type of schema.types) {
      if (typeNames.has(type.name)) {
        errors.push({
          type: 'duplicate_type',
          message: `Duplicate type name: ${type.name}`,
          location: type.name
        });
      }
      typeNames.add(type.name);

      if (!/^[A-Z][a-zA-Z0-9]*$/.test(type.name)) {
        errors.push({
          type: 'invalid_type_name',
          message: `Type name must start with uppercase letter: ${type.name}`,
          location: type.name
        });
      }
    }
  }

  private validateFieldNames(schema: ParsedSchema, errors: ValidationError[]): void {
    for (const type of schema.types) {
      const fieldNames = new Set<string>();
      
      for (const field of type.fields) {
        if (fieldNames.has(field.name)) {
          errors.push({
            type: 'duplicate_field',
            message: `Duplicate field name in ${type.name}: ${field.name}`,
            location: `${type.name}.${field.name}`
          });
        }
        fieldNames.add(field.name);

        if (!/^[a-z][a-zA-Z0-9]*$/.test(field.name)) {
          errors.push({
            type: 'invalid_field_name',
            message: `Field name must start with lowercase letter: ${field.name}`,
            location: `${type.name}.${field.name}`
          });
        }
      }
    }
  }

  private validateCircularReferences(schema: ParsedSchema, errors: ValidationError[]): void {
    const visited = new Set<string>();
    const stack = new Set<string>();

    const visit = (typeName: string, path: string[]): void => {
      if (stack.has(typeName)) {
        errors.push({
          type: 'circular_reference',
          message: `Circular reference detected: ${path.join(' -> ')} -> ${typeName}`,
          location: typeName
        });
        return;
      }

      if (visited.has(typeName)) return;

      visited.add(typeName);
      stack.add(typeName);

      const type = schema.types.find(t => t.name === typeName);
      if (type) {
        for (const field of type.fields) {
          if (!field.nullable && !field.list) {
            visit(field.type, [...path, typeName]);
          }
        }
      }

      stack.delete(typeName);
    };

    for (const type of schema.types) {
      visit(type.name, []);
    }
  }

  private validateTypeReferences(schema: ParsedSchema, errors: ValidationError[]): void {
    const typeNames = new Set(schema.types.map(t => t.name));
    const builtInTypes = new Set(['String', 'Int', 'Float', 'Boolean', 'ID']);

    for (const type of schema.types) {
      for (const field of type.fields) {
        if (!typeNames.has(field.type) && !builtInTypes.has(field.type)) {
          errors.push({
            type: 'unknown_type',
            message: `Unknown type reference: ${field.type}`,
            location: `${type.name}.${field.name}`
          });
        }

        for (const arg of field.args) {
          if (!typeNames.has(arg.type) && !builtInTypes.has(arg.type)) {
            errors.push({
              type: 'unknown_type',
              message: `Unknown type reference in argument: ${arg.type}`,
              location: `${type.name}.${field.name}(${arg.name})`
            });
          }
        }
      }
    }
  }

  private validateNamingConventions(schema: ParsedSchema, warnings: ValidationWarning[]): void {
    for (const type of schema.types) {
      if (type.kind === 'object' && !type.name.endsWith('Type') && type.name !== 'Query' && type.name !== 'Mutation') {
        // This is just a style preference, not an error
      }

      for (const field of type.fields) {
        if (field.list && !field.name.endsWith('s') && !field.name.endsWith('List')) {
          warnings.push({
            type: 'naming_convention',
            message: `List field should have plural name: ${field.name}`,
            location: `${type.name}.${field.name}`
          });
        }
      }
    }
  }

  private validateDeprecations(schema: ParsedSchema, warnings: ValidationWarning[]): void {
    for (const type of schema.types) {
      for (const field of type.fields) {
        if (field.deprecated && !field.deprecationReason) {
          warnings.push({
            type: 'missing_deprecation_reason',
            message: `Deprecated field missing reason: ${field.name}`,
            location: `${type.name}.${field.name}`
          });
        }
      }
    }
  }

  private validateComplexity(schema: ParsedSchema, warnings: ValidationWarning[]): void {
    for (const type of schema.types) {
      if (type.fields.length > 50) {
        warnings.push({
          type: 'high_complexity',
          message: `Type has many fields (${type.fields.length}), consider splitting`,
          location: type.name
        });
      }

      for (const field of type.fields) {
        if (field.args.length > 10) {
          warnings.push({
            type: 'high_complexity',
            message: `Field has many arguments (${field.args.length}), consider input type`,
            location: `${type.name}.${field.name}`
          });
        }
      }
    }
  }
}
