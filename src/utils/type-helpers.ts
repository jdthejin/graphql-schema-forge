export function isScalarType(type: string): boolean {
  return ['String', 'Int', 'Float', 'Boolean', 'ID'].includes(type);
}

export function unwrapType(type: string): string {
  return type.replace(/[\[\]!]/g, '');
}

export function isNullable(type: string): boolean {
  return !type.endsWith('!');
}

export function isList(type: string): boolean {
  return type.includes('[');
}
