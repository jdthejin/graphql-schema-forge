import { ParsedSchema, TypeDefinition, FieldDefinition } from '../parser/schema-parser';

export interface DesignerState {
  types: VisualType[];
  connections: Connection[];
  layout: Layout;
}

export interface VisualType {
  id: string;
  definition: TypeDefinition;
  position: Position;
  size: Size;
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
  field: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

export interface Layout {
  algorithm: 'force' | 'hierarchical' | 'circular' | 'grid';
  spacing: number;
  direction: 'horizontal' | 'vertical';
}

export class VisualDesigner {
  private state: DesignerState;

  constructor() {
    this.state = {
      types: [],
      connections: [],
      layout: {
        algorithm: 'force',
        spacing: 100,
        direction: 'horizontal'
      }
    };
  }

  loadSchema(schema: ParsedSchema): void {
    this.state.types = schema.types.map((type, index) => ({
      id: type.name,
      definition: type,
      position: { x: 0, y: 0 },
      size: { width: 200, height: 100 + type.fields.length * 30 }
    }));

    this.state.connections = this.extractConnections(schema);
    this.applyLayout();
  }

  private extractConnections(schema: ParsedSchema): Connection[] {
    const connections: Connection[] = [];
    const typeMap = new Map(schema.types.map(t => [t.name, t]));

    for (const type of schema.types) {
      for (const field of type.fields) {
        const targetType = typeMap.get(field.type);
        if (targetType) {
          connections.push({
            id: `${type.name}.${field.name}`,
            from: type.name,
            to: field.type,
            field: field.name,
            type: field.list ? 'one-to-many' : 'one-to-one'
          });
        }
      }
    }

    return connections;
  }

  private applyLayout(): void {
    switch (this.state.layout.algorithm) {
      case 'force':
        this.applyForceLayout();
        break;
      case 'hierarchical':
        this.applyHierarchicalLayout();
        break;
      case 'circular':
        this.applyCircularLayout();
        break;
      case 'grid':
        this.applyGridLayout();
        break;
    }
  }

  private applyForceLayout(): void {
    const iterations = 100;
    const repulsion = 1000;
    const attraction = 0.1;

    for (let i = 0; i < iterations; i++) {
      for (const type of this.state.types) {
        let fx = 0;
        let fy = 0;

        for (const other of this.state.types) {
          if (type.id === other.id) continue;

          const dx = type.position.x - other.position.x;
          const dy = type.position.y - other.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;

          const force = repulsion / (distance * distance);
          fx += (dx / distance) * force;
          fy += (dy / distance) * force;
        }

        for (const conn of this.state.connections) {
          if (conn.from === type.id) {
            const target = this.state.types.find(t => t.id === conn.to);
            if (target) {
              const dx = target.position.x - type.position.x;
              const dy = target.position.y - type.position.y;
              fx += dx * attraction;
              fy += dy * attraction;
            }
          }
        }

        type.position.x += fx * 0.1;
        type.position.y += fy * 0.1;
      }
    }
  }

  private applyHierarchicalLayout(): void {
    const levels = this.calculateLevels();
    const spacing = this.state.layout.spacing;

    levels.forEach((typeIds, level) => {
      typeIds.forEach((typeId, index) => {
        const type = this.state.types.find(t => t.id === typeId);
        if (type) {
          if (this.state.layout.direction === 'horizontal') {
            type.position.x = level * spacing * 3;
            type.position.y = index * spacing * 2;
          } else {
            type.position.x = index * spacing * 2;
            type.position.y = level * spacing * 3;
          }
        }
      });
    });
  }

  private calculateLevels(): Map<number, string[]> {
    const levels = new Map<number, string[]>();
    const visited = new Set<string>();
    const queue: Array<{ id: string; level: number }> = [];

    const rootTypes = this.state.types.filter(t => 
      t.definition.name === 'Query' || 
      t.definition.name === 'Mutation' ||
      !this.state.connections.some(c => c.to === t.id)
    );

    rootTypes.forEach(type => {
      queue.push({ id: type.id, level: 0 });
    });

    while (queue.length > 0) {
      const { id, level } = queue.shift()!;
      
      if (visited.has(id)) continue;
      visited.add(id);

      if (!levels.has(level)) {
        levels.set(level, []);
      }
      levels.get(level)!.push(id);

      const outgoing = this.state.connections.filter(c => c.from === id);
      outgoing.forEach(conn => {
        if (!visited.has(conn.to)) {
          queue.push({ id: conn.to, level: level + 1 });
        }
      });
    }

    return levels;
  }

  private applyCircularLayout(): void {
    const radius = 300;
    const centerX = 400;
    const centerY = 400;
    const angleStep = (2 * Math.PI) / this.state.types.length;

    this.state.types.forEach((type, index) => {
      const angle = index * angleStep;
      type.position.x = centerX + radius * Math.cos(angle);
      type.position.y = centerY + radius * Math.sin(angle);
    });
  }

  private applyGridLayout(): void {
    const spacing = this.state.layout.spacing;
    const cols = Math.ceil(Math.sqrt(this.state.types.length));

    this.state.types.forEach((type, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      type.position.x = col * spacing * 3;
      type.position.y = row * spacing * 2;
    });
  }

  exportToSDL(): string {
    let sdl = '';

    for (const visualType of this.state.types) {
      const type = visualType.definition;
      
      if (type.description) {
        sdl += `"""\n${type.description}\n"""\n`;
      }

      sdl += `type ${type.name}`;
      
      if (type.interfaces && type.interfaces.length > 0) {
        sdl += ` implements ${type.interfaces.join(' & ')}`;
      }
      
      sdl += ' {\n';

      for (const field of type.fields) {
        if (field.description) {
          sdl += `  """\n  ${field.description}\n  """\n`;
        }
        
        sdl += `  ${field.name}`;
        
        if (field.args.length > 0) {
          sdl += '(';
          sdl += field.args.map(arg => {
            let argStr = `${arg.name}: ${arg.type}`;
            if (!arg.nullable) argStr += '!';
            if (arg.defaultValue !== undefined) {
              argStr += ` = ${JSON.stringify(arg.defaultValue)}`;
            }
            return argStr;
          }).join(', ');
          sdl += ')';
        }
        
        sdl += ': ';
        if (field.list) sdl += '[';
        sdl += field.type;
        if (!field.nullable) sdl += '!';
        if (field.list) sdl += ']!';
        
        if (field.deprecated) {
          sdl += ` @deprecated`;
          if (field.deprecationReason) {
            sdl += `(reason: "${field.deprecationReason}")`;
          }
        }
        
        sdl += '\n';
      }

      sdl += '}\n\n';
    }

    return sdl;
  }

  getState(): DesignerState {
    return this.state;
  }

  setState(state: DesignerState): void {
    this.state = state;
  }
}
