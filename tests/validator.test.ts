import { SchemaParser } from '../src/parser/schema-parser';
import { SchemaValidator } from '../src/validator/schema-validator';

describe('SchemaValidator', () => {
  let parser: SchemaParser;
  let validator: SchemaValidator;

  beforeEach(() => {
    parser = new SchemaParser();
    validator = new SchemaValidator();
  });

  test('validates correct schema', () => {
    const sdl = `
      type User {
        id: ID!
        name: String!
      }
      
      type Query {
        users: [User!]!
      }
    `;

    const schema = parser.parse(sdl);
    const result = validator.validate(schema);
    
    expect(result.valid).toBe(true);
    expect(result.errors.length).toBe(0);
  });

  test('detects duplicate type names', () => {
    const sdl = `
      type User {
        id: ID!
      }
      
      type User {
        name: String!
      }
    `;

    const schema = parser.parse(sdl);
    const result = validator.validate(schema);
    
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.type === 'duplicate_type')).toBe(true);
  });

  test('detects unknown type references', () => {
    const sdl = `
      type User {
        id: ID!
        profile: Profile
      }
      
      type Query {
        users: [User!]!
      }
    `;

    const schema = parser.parse(sdl);
    const result = validator.validate(schema);
    
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.type === 'unknown_type')).toBe(true);
  });
});
