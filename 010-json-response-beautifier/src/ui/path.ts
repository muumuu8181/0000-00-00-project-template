import { EditorState } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';

export function getPath(
  state: EditorState,
  pos: number,
  type: 'json' | 'xml',
): string {
  if (type === 'json') return getJsonPath(state, pos);
  if (type === 'xml') return getXmlPath(state, pos);
  return '';
}

function getJsonPath(state: EditorState, pos: number): string {
  const tree = syntaxTree(state);
  let node = tree.resolveInner(pos, -1);
  const path: string[] = [];

  while (node.parent) {
    const parent = node.parent;
    if (parent.name === 'Property') {
      // Find the key of this property
      const keyNode = parent.getChild('PropertyName');
      if (keyNode) {
        let key = state.sliceDoc(keyNode.from, keyNode.to);
        // Remove quotes if present
        if (
          (key.startsWith('"') && key.endsWith('"')) ||
          (key.startsWith("'") && key.endsWith("'"))
        ) {
          key = key.slice(1, -1);
        }
        // If it's a valid identifier, use .key, else ["key"]
        if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
          path.unshift(`.${key}`);
        } else {
          path.unshift(`["${key}"]`);
        }
      }
      // Continue up from Property
      // The Property is inside Object usually.
    } else if (parent.name === 'Array') {
      // Find index of `node` among children
      // We only count actual value nodes, ignoring punctuation like [ ] ,
      let index = 0;
      let child = parent.firstChild;
      let found = false;
      while (child) {
        if (child.from === node.from && child.to === node.to) {
          found = true;
          break;
        }
        // Skip punctuation
        if (!['[', ']', ','].includes(child.name) && child.name !== 'Comment') {
          index++;
        }
        child = child.nextSibling;
      }
      if (found) {
        path.unshift(`[${index}]`);
      }
    }

    node = parent;
  }

  // Clean up leading dot if exists
  let result = path.join('');
  if (result.startsWith('.')) result = result.substring(1);
  return result;
}

function getXmlPath(state: EditorState, pos: number): string {
  const tree = syntaxTree(state);
  let node = tree.resolveInner(pos, -1);
  const path: string[] = [];

  while (node.parent) {
    const parent = node.parent;
    if (node.name === 'Element') {
      // Find tag name
      const openTag = node.getChild('OpenTag');
      if (openTag) {
        const tagNameNode = openTag.getChild('TagName');
        if (tagNameNode) {
          const tagName = state.sliceDoc(tagNameNode.from, tagNameNode.to);
          // Find index among siblings with same tag name? Or just child index?
          // XPath style: tag[1]
          let index = 1;
          let sibling = node.prevSibling;
          while (sibling) {
            if (sibling.name === 'Element') {
              // Check if same tag name
              const sOpen = sibling.getChild('OpenTag');
              const sTag = sOpen?.getChild('TagName');
              if (sTag && state.sliceDoc(sTag.from, sTag.to) === tagName) {
                index++;
              }
            }
            sibling = sibling.prevSibling;
          }

          path.unshift(`${tagName}[${index}]`);
        }
      }
    }
    node = parent;
  }

  return path.join('/');
}
