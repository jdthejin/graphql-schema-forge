import { SchemaParser } from '../src/parser/schema-parser';
import { SchemaDiffer } from '../src/differ/schema-differ';

describe('SchemaDiffer', () => {
  let parser: SchemaParser;
  let differ: SchemaDiffer;

  beforeEach(() => {
    parser = new SchemaParser();
    differ = new SchemaDiffer();
  });

  test('detects type removal as breaking', () => {
    const oldSdl = `
      type User {
        id: ID!
      }
      type Post {
        id: ID!
      }
    `;
    
    const newSdl = `
      type User {
        id: ID!
      }
    `;

    const oldSchema = parser.parse(oldSdl);
    const newSchema = parser.parse(newSdl);
    const diff = differ.diff(oldSchema, newSchema);
    
    expect(diff.breaking.length).toBeGreaterThan(0);
    expect(diff.breaking.some(c => c.type === 'type_removed')).toBe(true);
  });

  test('detects field addition as non-breaking', () => {
    const oldSdl = `
      type User {
        id: ID!
      }
    `;
    
    const newSdl = `
      type User {
        id: ID!
        name: String!
      }
    `;

    const oldSchema = parser.parse(oldSdl);
    const newSchema = parser.parse(newSdl);
    const diff = differ.diff(oldSchema, newSchema);
    
    expect(diff.nonBreaking.some(c => c.type === 'field_added')).toBe(true);
  });

  test('detects required argument addition as breaking', () => {
    const oldSdl = `
      type Query {
        users: [User!]!
      }
      type User {
        id: ID!
      }
    `;
    
    const newSdl = `
      type Query {
        users(limit: Int!): [User!]!
      }
      type User {
        id: ID!
      }
    `;

    const oldSchema = parser.parse(oldSdl);
    const newSchema = parser.parse(newSdl);
    const diff = differ.diff(oldSchema, newSchema);
    
    expect(diff.breaking.some(c => c.type === 'required_argument_added')).toBe(true);
  });
});
