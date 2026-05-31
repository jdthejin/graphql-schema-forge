import { ParsedSchema, FieldDefinition } from '../parser/schema-parser';

export interface PerformanceReport {
  nplusOneRisks: NPlusOneRisk[];
  cachingOpportunities: CachingOpportunity[];
  optimizationSuggestions: string[];
}

export interface NPlusOneRisk {
  location: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface CachingOpportunity {
  location: string;
  reason: string;
  ttl: number;
}

export class PerformanceAnalyzer {
  analyze(schema: ParsedSchema): PerformanceReport {
    const nplusOneRisks: NPlusOneRisk[] = [];
    const cachingOpportunities: CachingOpportunity[] = [];
    const optimizationSuggestions: string[] = [];

    this.detectNPlusOne(schema, nplusOneRisks);
    this.identifyCachingOpportunities(schema, cachingOpportunities);
    this.generateOptimizationSuggestions(schema, optimizationSuggestions);

    return {
      nplusOneRisks,
      cachingOpportunities,
      optimizationSuggestions
    };
  }

  private detectNPlusOne(schema: ParsedSchema, risks: NPlusOneRisk[]): void {
    for (const type of schema.types) {
      for (const field of type.fields) {
        if (field.list) {
          const relatedType = schema.types.find(t => t.name === field.type);
          if (relatedType) {
            const hasRelations = relatedType.fields.some(f => 
              !['String', 'Int', 'Float', 'Boolean', 'ID'].includes(f.type)
            );

            if (hasRelations) {
              risks.push({
                location: `${type.name}.${field.name}`,
                description: 'List field with nested relations may cause N+1 queries',
                severity: 'high'
              });
            }
          }
        }
      }
    }
  }

  private identifyCachingOpportunities(schema: ParsedSchema, opportunities: CachingOpportunity[]): void {
    for (const query of schema.queries) {
      if (query.args.length === 1 && query.args[0].name === 'id') {
        opportunities.push({
          location: `Query.${query.name}`,
          reason: 'Single entity lookup by ID',
          ttl: 300
        });
      }

      if (query.list && query.args.length === 0) {
        opportunities.push({
          location: `Query.${query.name}`,
          reason: 'List query with no arguments',
          ttl: 60
        });
      }
    }
  }

  private generateOptimizationSuggestions(schema: ParsedSchema, suggestions: string[]): void {
    const listQueries = schema.queries.filter(q => q.list);
    
    for (const query of listQueries) {
      const hasPagination = query.args.some(a => 
        ['limit', 'offset', 'first', 'after', 'last', 'before'].includes(a.name)
      );

      if (!hasPagination) {
        suggestions.push(`Add pagination to Query.${query.name} to prevent large result sets`);
      }
    }

    for (const type of schema.types) {
      if (type.fields.length > 20) {
        suggestions.push(`Consider splitting ${type.name} into smaller types for better performance`);
      }
    }
  }
}
