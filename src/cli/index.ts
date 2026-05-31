#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import { SchemaParser } from '../parser/schema-parser';
import { SchemaValidator } from '../validator/schema-validator';
import { ResolverGenerator } from '../generator/resolver-generator';
import { SchemaDiffer } from '../differ/schema-differ';
import { MockGenerator } from '../mock/mock-generator';

const program = new Command();

program
  .name('graphql-forge')
  .description('GraphQL schema designer and code generator')
  .version('1.0.0');

program
  .command('validate')
  .description('Validate a GraphQL schema')
  .argument('<schema>', 'Path to schema file')
  .action((schemaPath: string) => {
    const sdl = fs.readFileSync(schemaPath, 'utf8');
    const parser = new SchemaParser();
    const validator = new SchemaValidator();

    try {
      const schema = parser.parse(sdl);
      const result = validator.validate(schema);

      if (result.valid) {
        console.log('✓ Schema is valid');
      } else {
        console.log('✗ Schema has errors:');
        result.errors.forEach(err => {
          console.log(`  - ${err.type}: ${err.message} (${err.location})`);
        });
      }

      if (result.warnings.length > 0) {
        console.log('\nWarnings:');
        result.warnings.forEach(warn => {
          console.log(`  - ${warn.type}: ${warn.message} (${warn.location})`);
        });
      }

      process.exit(result.valid ? 0 : 1);
    } catch (error: any) {
      console.error('Error parsing schema:', error.message);
      process.exit(1);
    }
  });

program
  .command('generate')
  .description('Generate resolvers from schema')
  .argument('<schema>', 'Path to schema file')
  .option('-l, --lang <language>', 'Target language', 'typescript')
  .option('-f, --framework <framework>', 'Target framework')
  .option('-o, --output <path>', 'Output file path')
  .option('--tests', 'Include test scaffolding')
  .action((schemaPath: string, options: any) => {
    const sdl = fs.readFileSync(schemaPath, 'utf8');
    const parser = new SchemaParser();
    const generator = new ResolverGenerator();

    try {
      const schema = parser.parse(sdl);
      const code = generator.generate(schema, {
        language: options.lang,
        framework: options.framework,
        includeTests: options.tests,
        includeComments: true
      });

      if (options.output) {
        fs.writeFileSync(options.output, code);
        console.log(`✓ Resolvers written to ${options.output}`);
      } else {
        console.log(code);
      }
    } catch (error: any) {
      console.error('Error generating resolvers:', error.message);
      process.exit(1);
    }
  });

program
  .command('diff')
  .description('Compare two schema versions')
  .argument('<old>', 'Path to old schema')
  .argument('<new>', 'Path to new schema')
  .option('-f, --format <format>', 'Output format', 'text')
  .action((oldPath: string, newPath: string, options: any) => {
    const oldSdl = fs.readFileSync(oldPath, 'utf8');
    const newSdl = fs.readFileSync(newPath, 'utf8');
    const parser = new SchemaParser();
    const differ = new SchemaDiffer();

    try {
      const oldSchema = parser.parse(oldSdl);
      const newSchema = parser.parse(newSdl);
      const diff = differ.diff(oldSchema, newSchema);

      console.log('# Schema Changes\n');

      if (diff.breaking.length > 0) {
        console.log('## Breaking Changes\n');
        diff.breaking.forEach(change => {
          console.log(`- **${change.type}**: ${change.description}`);
        });
        console.log('');
      }

      if (diff.nonBreaking.length > 0) {
        console.log('## Non-Breaking Changes\n');
        diff.nonBreaking.forEach(change => {
          console.log(`- **${change.type}**: ${change.description}`);
        });
        console.log('');
      }

      if (diff.deprecated.length > 0) {
        console.log('## Deprecations\n');
        diff.deprecated.forEach(change => {
          console.log(`- **${change.type}**: ${change.description}`);
        });
        console.log('');
      }

      console.log(`\nSummary: ${diff.breaking.length} breaking, ${diff.nonBreaking.length} non-breaking, ${diff.deprecated.length} deprecated`);
      
      process.exit(diff.breaking.length > 0 ? 1 : 0);
    } catch (error: any) {
      console.error('Error comparing schemas:', error.message);
      process.exit(1);
    }
  });

program
  .command('mock')
  .description('Generate mock data from schema')
  .argument('<schema>', 'Path to schema file')
  .option('-t, --type <type>', 'Type to generate', 'User')
  .option('-c, --count <count>', 'Number of items', '10')
  .option('-o, --output <path>', 'Output file path')
  .action((schemaPath: string, options: any) => {
    const sdl = fs.readFileSync(schemaPath, 'utf8');
    const parser = new SchemaParser();
    const mockGen = new MockGenerator();

    try {
      const schema = parser.parse(sdl);
      const data = mockGen.generate(schema, options.type, parseInt(options.count));

      const output = JSON.stringify(data, null, 2);

      if (options.output) {
        fs.writeFileSync(options.output, output);
        console.log(`✓ Mock data written to ${options.output}`);
      } else {
        console.log(output);
      }
    } catch (error: any) {
      console.error('Error generating mock data:', error.message);
      process.exit(1);
    }
  });

program.parse();
