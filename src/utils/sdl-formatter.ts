export class SDLFormatter {
  format(sdl: string): string {
    const lines = sdl.split('\n');
    const formatted: string[] = [];
    let indent = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.endsWith('}')) {
        indent--;
      }

      if (trimmed) {
        formatted.push('  '.repeat(indent) + trimmed);
      } else {
        formatted.push('');
      }

      if (trimmed.endsWith('{')) {
        indent++;
      }
    }

    return formatted.join('\n');
  }

  minify(sdl: string): string {
    return sdl
      .replace(/\s+/g, ' ')
      .replace(/\s*{\s*/g, '{')
      .replace(/\s*}\s*/g, '}')
      .replace(/\s*:\s*/g, ':')
      .replace(/\s*,\s*/g, ',')
      .trim();
  }
}
