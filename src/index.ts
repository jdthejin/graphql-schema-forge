export { SchemaParser, ParsedSchema, TypeDefinition, FieldDefinition } from './parser/schema-parser';
export { SchemaValidator, ValidationResult } from './validator/schema-validator';
export { ResolverGenerator, GeneratorOptions } from './generator/resolver-generator';
export { SchemaDiffer, SchemaDiff, Change } from './differ/schema-differ';
export { MockGenerator, MockOptions } from './mock/mock-generator';
export { ComplexityAnalyzer, ComplexityReport } from './analyzer/complexity-analyzer';

export class SchemaForge {
  private parser = new SchemaParser();
  private validator = new SchemaValidator();
  private generator = new ResolverGenerator();
  private differ = new SchemaDiffer();
  private mockGen = new MockGenerator();
  private analyzer = new ComplexityAnalyzer();

  loadSchema(sdl: string): ParsedSchema {
    return this.parser.parse(sdl);
  }

  validate(schema: ParsedSchema): ValidationResult {
    return this.validator.validate(schema);
  }

  generateResolvers(schema: ParsedSchema, options: GeneratorOptions): string {
    return this.generator.generate(schema, options);
  }

  diff(oldSchema: ParsedSchema, newSchema: ParsedSchema): SchemaDiff {
    return this.differ.diff(oldSchema, newSchema);
  }

  generateMockData(schema: ParsedSchema, typeName: string, count: number): any[] {
    return this.mockGen.generate(schema, typeName, count);
  }

  analyzeComplexity(schema: ParsedSchema): ComplexityReport {
    return this.analyzer.analyze(schema);
  }
}
