import { ParsedSchema, FieldDefinition } from '../parser/schema-parser';

export interface SecurityIssue {
  severity: 'high' | 'medium' | 'low';
  type: string;
  location: string;
  description: string;
  recommendation: string;
}

export class SecurityValidator {
  validate(schema: ParsedSchema): SecurityIssue[] {
    const issues: SecurityIssue[] = [];

    this.checkAuthenticationRequirements(schema, issues);
    this.checkRateLimiting(schema, issues);
    this.checkDepthLimits(schema, issues);
    this.checkSensitiveFields(schema, issues);

    return issues;
  }

  private checkAuthenticationRequirements(schema: ParsedSchema, issues: SecurityIssue[]): void {
    for (const mutation of schema.mutations) {
      if (!this.hasAuthDirective(mutation)) {
        issues.push({
          severity: 'high',
          type: 'missing_authentication',
          location: `Mutation.${mutation.name}`,
          description: 'Mutation has no authentication requirement',
          recommendation: 'Add @auth directive or implement authentication check'
        });
      }
    }
  }

  private checkRateLimiting(schema: ParsedSchema, issues: SecurityIssue[]): void {
    for (const query of schema.queries) {
      if (query.list && !this.hasRateLimitDirective(query)) {
        issues.push({
          severity: 'medium',
          type: 'missing_rate_limit',
          location: `Query.${query.name}`,
          description: 'List query has no rate limiting',
          recommendation: 'Add @rateLimit directive or implement rate limiting'
        });
      }
    }
  }

  private checkDepthLimits(schema: ParsedSchema, issues: SecurityIssue[]): void {
    const maxDepth = this.calculateMaxDepth(schema);
    if (maxDepth > 10) {
      issues.push({
        severity: 'high',
        type: 'excessive_depth',
        location: 'Schema',
        description: `Schema allows queries up to ${maxDepth} levels deep`,
        recommendation: 'Implement query depth limiting'
      });
    }
  }

  private checkSensitiveFields(schema: ParsedSchema, issues: SecurityIssue[]): void {
    const sensitiveNames = ['password', 'secret', 'token', 'key', 'credential'];
    
    for (const type of schema.types) {
      for (const field of type.fields) {
        if (sensitiveNames.some(s => field.name.toLowerCase().includes(s))) {
          issues.push({
            severity: 'high',
            type: 'sensitive_field_exposed',
            location: `${type.name}.${field.name}`,
            description: 'Potentially sensitive field exposed in schema',
            recommendation: 'Remove sensitive field or add access control'
          });
        }
      }
    }
  }

  private hasAuthDirective(field: FieldDefinition): boolean {
    return false;
  }

  private hasRateLimitDirective(field: FieldDefinition): boolean {
    return false;
  }

  private calculateMaxDepth(schema: ParsedSchema): number {
    let maxDepth = 0;
    const visited = new Set<string>();

    const calculateDepth = (typeName: string, currentDepth: number): number => {
      if (visited.has(typeName) || currentDepth > 20) {
        return currentDepth;
      }

      visited.add(typeName);
      const type = schema.types.find(t => t.name === typeName);
      if (!type) return currentDepth;

      let depth = currentDepth;
      for (const field of type.fields) {
        const fieldDepth = calculateDepth(field.type, currentDepth + 1);
        depth = Math.max(depth, fieldDepth);
      }

      visited.delete(typeName);
      return depth;
    };

    for (const query of schema.queries) {
      const depth = calculateDepth(query.type, 1);
      maxDepth = Math.max(maxDepth, depth);
    }

    return maxDepth;
  }
}
