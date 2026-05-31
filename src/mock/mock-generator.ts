import { ParsedSchema, TypeDefinition, FieldDefinition } from '../parser/schema-parser';
import { faker } from '@faker-js/faker';

export interface MockOptions {
  count?: number;
  locale?: string;
  seed?: number;
}

export class MockGenerator {
  private faker: typeof faker;

  constructor(options: MockOptions = {}) {
    this.faker = faker;
    if (options.locale) {
      faker.setLocale(options.locale);
    }
    if (options.seed) {
      faker.seed(options.seed);
    }
  }

  generate(schema: ParsedSchema, typeName: string, count: number = 10): any[] {
    const type = schema.types.find(t => t.name === typeName);
    if (!type) {
      throw new Error(`Type ${typeName} not found in schema`);
    }

    const results: any[] = [];
    for (let i = 0; i < count; i++) {
      results.push(this.generateObject(type, schema));
    }
    return results;
  }

  private generateObject(type: TypeDefinition, schema: ParsedSchema): any {
    const obj: any = {};

    for (const field of type.fields) {
      if (field.list) {
        obj[field.name] = this.generateList(field, schema);
      } else {
        obj[field.name] = this.generateValue(field, schema);
      }
    }

    return obj;
  }

  private generateList(field: FieldDefinition, schema: ParsedSchema): any[] {
    const count = faker.number.int({ min: 0, max: 5 });
    const list: any[] = [];

    for (let i = 0; i < count; i++) {
      list.push(this.generateValue(field, schema));
    }

    return list;
  }

  private generateValue(field: FieldDefinition, schema: ParsedSchema): any {
    if (field.nullable && faker.datatype.boolean()) {
      return null;
    }

    switch (field.type) {
      case 'String':
        return this.generateString(field.name);
      case 'Int':
        return faker.number.int({ min: 1, max: 1000 });
      case 'Float':
        return faker.number.float({ min: 0, max: 1000, precision: 0.01 });
      case 'Boolean':
        return faker.datatype.boolean();
      case 'ID':
        return faker.string.uuid();
      default:
        const relatedType = schema.types.find(t => t.name === field.type);
        if (relatedType) {
          return this.generateObject(relatedType, schema);
        }
        return null;
    }
  }

  private generateString(fieldName: string): string {
    const lowerName = fieldName.toLowerCase();

    if (lowerName.includes('email')) return faker.internet.email();
    if (lowerName.includes('name')) return faker.person.fullName();
    if (lowerName.includes('title')) return faker.lorem.sentence();
    if (lowerName.includes('description') || lowerName.includes('content')) return faker.lorem.paragraph();
    if (lowerName.includes('url') || lowerName.includes('link')) return faker.internet.url();
    if (lowerName.includes('phone')) return faker.phone.number();
    if (lowerName.includes('address')) return faker.location.streetAddress();
    if (lowerName.includes('city')) return faker.location.city();
    if (lowerName.includes('country')) return faker.location.country();
    if (lowerName.includes('company')) return faker.company.name();
    if (lowerName.includes('username')) return faker.internet.userName();
    if (lowerName.includes('password')) return faker.internet.password();
    if (lowerName.includes('color')) return faker.color.human();
    if (lowerName.includes('date')) return faker.date.past().toISOString();

    return faker.lorem.words(3);
  }
}
