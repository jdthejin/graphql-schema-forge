import { SchemaParser } from '../src/parser/schema-parser';

describe('SchemaParser', () => {
  let parser: SchemaParser;

  beforeEach(() => {
    parser = new SchemaParser();
  });

  test('parses basic schema', () => {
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
    
    expect(schema.types.length).toBeGreaterThan(0);
    expect(schema.queries.length).toBe(1);
    expect(schema.queries[0].name).toBe('users');
  });

  test('extracts field types correctly', () => {
    const sdl = `
      type User {
        id: ID!
        name: String!
        email: String
        posts: [Post!]!
      }
      
      type Post {
        id: ID!
        title: String!
      }
    `;

    const schema = parser.parse(sdl);
    const userType = schema.types.find(t => t.name === 'User');
    
    expect(userType).toBeDefined();
    expect(userType!.fields.length).toBe(4);
    
    const idField = userType!.fields.find(f => f.name === 'id');
    expect(idField!.nullable).toBe(false);
    
    const emailField = userType!.fields.find(f => f.name === 'email');
    expect(emailField!.nullable).toBe(true);
    
    const postsField = userType!.fields.find(f => f.name === 'posts');
    expect(postsField!.list).toBe(true);
  });

  test('parses arguments', () => {
    const sdl = `
      type Query {
        user(id: ID!): User
        posts(limit: Int, offset: Int): [Post!]!
      }
      
      type User {
        id: ID!
      }
      
      type Post {
        id: ID!
      }
    `;

    const schema = parser.parse(sdl);
    const userQuery = schema.queries.find(q => q.name === 'user');
    
    expect(userQuery!.args.length).toBe(1);
    expect(userQuery!.args[0].name).toBe('id');
    expect(userQuery!.args[0].nullable).toBe(false);
    
    const postsQuery = schema.queries.find(q => q.name === 'posts');
    expect(postsQuery!.args.length).toBe(2);
  });
});
