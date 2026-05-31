import { parse, DocumentNode, DefinitionNode, ObjectTypeDefinitionNode, FieldDefinitionNode } from 'graphql';

export interface ParsedSchema {
  types: TypeDefinition[];
  queries: FieldDefinition[];
  mutations: FieldDefinition[];
  subscriptions: FieldDefinition[];
  directives: DirectiveDefinition[];
}

export interface TypeDefinition {
  name: string;
  kind: 'object' | 'interface' | 'union' | 'enum' | 'scalar' | 'input';
  fields: FieldDefinition[];
  interfaces?: string[];
  description?: string;
}

export interface FieldDefinition {
  name: string;
  type: string;
  args: ArgumentDefinition[];
  nullable: boolean;
  list: boolean;
  description?: string;
  deprecated?: boolean;
  deprecationReason?: string;
}

export interface ArgumentDefinition {
  name: string;
  type: string;
  defaultValue?: any;
  nullable: boolean;
  description?: string;
}

export interface DirectiveDefinition {
  name: string;
  locations: string[];
  args: ArgumentDefinition[];
  repeatable: boolean;
}

export class SchemaParser {
  parse(sdl: string): ParsedSchema {
    const document = parse(sdl);
    
    return {
      types: this.extractTypes(document),
      queries: this.extractOperations(document, 'Query'),
      mutations: this.extractOperations(document, 'Mutation'),
      subscriptions: this.extractOperations(document, 'Subscription'),
      directives: this.extractDirectives(document)
    };
  }

  private extractTypes(document: DocumentNode): TypeDefinition[] {
    const types: TypeDefinition[] = [];
    
    for (const def of document.definitions) {
      if (def.kind === 'ObjectTypeDefinition' || 
          def.kind === 'InterfaceTypeDefinition' ||
          def.kind === 'InputObjectTypeDefinition') {
        types.push({
          name: def.name.value,
          kind: this.mapKind(def.kind),
          fields: this.extractFields(def),
          interfaces: def.kind === 'ObjectTypeDefinition' ? 
            def.interfaces?.map(i => i.name.value) : undefined,
          description: def.description?.value
        });
      } else if (def.kind === 'EnumTypeDefinition') {
        types.push({
          name: def.name.value,
          kind: 'enum',
          fields: def.values?.map(v => ({
            name: v.name.value,
            type: 'EnumValue',
            args: [],
            nullable: false,
            list: false,
            description: v.description?.value
          })) || [],
          description: def.description?.value
        });
      } else if (def.kind === 'ScalarTypeDefinition') {
        types.push({
          name: def.name.value,
          kind: 'scalar',
          fields: [],
          description: def.description?.value
        });
      } else if (def.kind === 'UnionTypeDefinition') {
        types.push({
          name: def.name.value,
          kind: 'union',
          fields: [],
          description: def.description?.value
        });
      }
    }
    
    return types;
  }

  private extractOperations(document: DocumentNode, typeName: string): FieldDefinition[] {
    for (const def of document.definitions) {
      if (def.kind === 'ObjectTypeDefinition' && def.name.value === typeName) {
        return this.extractFields(def);
      }
    }
    return [];
  }

  private extractFields(def: any): FieldDefinition[] {
    if (!def.fields) return [];
    
    return def.fields.map((field: any) => ({
      name: field.name.value,
      type: this.extractType(field.type),
      args: this.extractArguments(field.arguments),
      nullable: field.type.kind !== 'NonNullType',
      list: this.isListType(field.type),
      description: field.description?.value,
      deprecated: field.directives?.some((d: any) => d.name.value === 'deprecated'),
      deprecationReason: field.directives?.find((d: any) => d.name.value === 'deprecated')
        ?.arguments?.find((a: any) => a.name.value === 'reason')?.value?.value
    }));
  }

  private extractArguments(args: any[]): ArgumentDefinition[] {
    if (!args) return [];
    
    return args.map(arg => ({
      name: arg.name.value,
      type: this.extractType(arg.type),
      defaultValue: arg.defaultValue?.value,
      nullable: arg.type.kind !== 'NonNullType',
      description: arg.description?.value
    }));
  }

  private extractDirectives(document: DocumentNode): DirectiveDefinition[] {
    const directives: DirectiveDefinition[] = [];
    
    for (const def of document.definitions) {
      if (def.kind === 'DirectiveDefinition') {
        directives.push({
          name: def.name.value,
          locations: def.locations.map(l => l.value),
          args: this.extractArguments(def.arguments || []),
          repeatable: def.repeatable || false
        });
      }
    }
    
    return directives;
  }

  private extractType(typeNode: any): string {
    if (typeNode.kind === 'NonNullType') {
      return this.extractType(typeNode.type);
    } else if (typeNode.kind === 'ListType') {
      return this.extractType(typeNode.type);
    } else if (typeNode.kind === 'NamedType') {
      return typeNode.name.value;
    }
    return 'Unknown';
  }

  private isListType(typeNode: any): boolean {
    if (typeNode.kind === 'ListType') {
      return true;
    } else if (typeNode.kind === 'NonNullType') {
      return this.isListType(typeNode.type);
    }
    return false;
  }

  private mapKind(kind: string): 'object' | 'interface' | 'union' | 'enum' | 'scalar' | 'input' {
    switch (kind) {
      case 'ObjectTypeDefinition': return 'object';
      case 'InterfaceTypeDefinition': return 'interface';
      case 'UnionTypeDefinition': return 'union';
      case 'EnumTypeDefinition': return 'enum';
      case 'ScalarTypeDefinition': return 'scalar';
      case 'InputObjectTypeDefinition': return 'input';
      default: return 'object';
    }
  }
}
