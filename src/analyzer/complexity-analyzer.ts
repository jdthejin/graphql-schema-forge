import { ParsedSchema, FieldDefinition } from '../parser/schema-parser';

export interface ComplexityReport {
  totalComplexity: number;
  queries: QueryComplexity[];
  recommendations: string[];
}

export interface QueryComplexity {
  name: string;
  complexity: number;
  depth: number;
  breadth: number;
}

export class ComplexityAnalyzer {
  analyze(schema: ParsedSchema): ComplexityReport {
    const queries: QueryComplexity[] = [];
    const recommendations: string[] = [];

    for (const query of schema.queries) {
      const complexity = this.calculateFieldComplexity(query, schema);
      queries.push({
        name: query.name,
        complexity: complexity.score,
        depth: complexity.depth,
        breadth: complexity.breadth
      });

      if (complexity.score > 100) {
        recommendations.push(`Query ${query.name} has high complexity (${complexity.score}), consider pagination`);
      }

      if (complexity.depth > 5) {
        recommendations.push(`Query ${query.name} has deep nesting (${complexity.depth} levels), consider flattening`);
      }
    }

    const totalComplexity = queries.reduce((sum, q) => sum + q.complexity, 0);

    return {
      totalComplexity,
      queries,
      recommendations
    };
  }

  private calculateFieldComplexity(field: FieldDefinition, schema: ParsedSchema): { score: number; depth: number; breadth: number } {
    let score = 1;
    let maxDepth = 0;
    let breadth = 0;

    if (field.list) {
      score *= 10;
    }

    breadth = field.args.length;
    score += breadth;

    const fieldType = schema.types.find(t => t.name === field.type);
    if (fieldType) {
      for (const subField of fieldType.fields) {
        const subComplexity = this.calculateFieldComplexity(subField, schema);
        score += subComplexity.score;
        maxDepth = Math.max(maxDepth, subComplexity.depth);
      }
    }

    return {
      score,
      depth: maxDepth + 1,
      breadth
    };
  }
}
