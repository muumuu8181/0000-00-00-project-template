import { v1 as uuidv1, v4 as uuidv4, v7 as uuidv7 } from 'uuid';
import { ulid } from 'ulid';
import { nanoid } from 'nanoid';

export type GeneratorType = 'uuid-v4' | 'uuid-v1' | 'uuid-v7' | 'ulid' | 'nanoid';

export interface GeneratorOptions {
  type: GeneratorType;
  count: number;
  uppercase?: boolean;
  braces?: boolean;
  hyphens?: boolean; // For UUID
}

export function generateIds(options: GeneratorOptions): string[] {
  const ids: string[] = [];
  for (let i = 0; i < options.count; i++) {
    let id = '';
    switch (options.type) {
      case 'uuid-v4':
        id = uuidv4();
        break;
      case 'uuid-v1':
        id = uuidv1();
        break;
      case 'uuid-v7':
        id = uuidv7();
        break;
      case 'ulid':
        id = ulid();
        break;
      case 'nanoid':
        id = nanoid();
        break;
    }

    if (options.type.startsWith('uuid')) {
        if (options.hyphens === false) {
             id = id.replace(/-/g, '');
        }
        if (options.braces) {
            id = `{${id}}`;
        }
    }

    if (options.uppercase) {
      id = id.toUpperCase();
    }

    ids.push(id);
  }
  return ids;
}
