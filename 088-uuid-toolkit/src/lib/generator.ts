import { v1, v4, v5, v7, validate } from 'uuid';
import { nanoid } from 'nanoid';
import { createId } from '@paralleldrive/cuid2';

export type IDType = 'uuid-v1' | 'uuid-v4' | 'uuid-v5' | 'uuid-v7' | 'nanoid' | 'cuid';

export const NAMESPACES = {
  DNS: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
  URL: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
  OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
};

export interface GenerationOptions {
  type: IDType;
  count: number;
  uppercase?: boolean;
  noDashes?: boolean; // UUID only
  namespace?: string; // UUID v5 only
  name?: string; // UUID v5 only
}

export function generateIds(options: GenerationOptions): string[] {
  const { type, count, uppercase, noDashes, namespace, name } = options;
  const results: string[] = [];

  for (let i = 0; i < count; i++) {
    let id = '';
    switch (type) {
      case 'uuid-v1':
        id = v1();
        break;
      case 'uuid-v4':
        id = v4();
        break;
      case 'uuid-v5': {
        if (!name) throw new Error('Name is required for UUID v5');

        let ns = NAMESPACES.URL;
        if (namespace) {
          if (!validate(namespace)) {
            const known = NAMESPACES[namespace as keyof typeof NAMESPACES];
            if (known) {
              ns = known;
            } else {
              throw new Error('Invalid namespace UUID');
            }
          } else {
            ns = namespace;
          }
        }
        id = v5(name, ns);
        break;
      }
      case 'uuid-v7':
        id = v7();
        break;
      case 'nanoid':
        id = nanoid();
        break;
      case 'cuid':
        id = createId();
        break;
      default:
        throw new Error(`Unknown ID type: ${type}`);
    }

    if (type.startsWith('uuid')) {
      if (noDashes) {
        id = id.replace(/-/g, '');
      }
    }

    if (uppercase) {
      id = id.toUpperCase();
    }

    results.push(id);
  }

  return results;
}

export function formatOutput(ids: string[], asArray: boolean): string {
  if (asArray) {
    return JSON.stringify(ids, null, 2);
  }
  return ids.join('\n');
}
