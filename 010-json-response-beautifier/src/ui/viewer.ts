import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { json } from '@codemirror/lang-json';
import { xml } from '@codemirror/lang-xml';
import { search } from '@codemirror/search';
import { getPath } from './path';

export function createViewer(
  container: HTMLElement,
  content: string,
  type: 'json' | 'xml',
) {
  const root = document.createElement('div');
  root.id = 'json-beautifier-container';
  container.appendChild(root);

  // Toolbar
  const toolbar = document.createElement('div');
  toolbar.id = 'beautifier-toolbar';

  const pathLabel = document.createElement('span');
  pathLabel.style.marginRight = '8px';
  pathLabel.style.fontWeight = 'bold';
  pathLabel.textContent = 'Path:';
  toolbar.appendChild(pathLabel);

  const pathDisplay = document.createElement('div');
  pathDisplay.id = 'beautifier-path';
  pathDisplay.title = 'Click to copy path';
  pathDisplay.textContent = type === 'json' ? '$' : '/';

  pathDisplay.addEventListener('click', () => {
    const text = pathDisplay.textContent || '';
    if (text) {
      navigator.clipboard.writeText(text);
      // Visual feedback
      pathDisplay.style.backgroundColor = '#dff0d8';
      pathDisplay.style.borderColor = '#d6e9c6';
      setTimeout(() => {
        pathDisplay.style.backgroundColor = '';
        pathDisplay.style.borderColor = '';
      }, 300);
    }
  });

  toolbar.appendChild(pathDisplay);

  // Add a "Copy Content" button
  const copyBtn = document.createElement('button');
  copyBtn.textContent = 'Copy Content';
  copyBtn.style.padding = '4px 8px';
  copyBtn.style.cursor = 'pointer';
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(content);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => (copyBtn.textContent = 'Copy Content'), 1000);
  });
  toolbar.appendChild(copyBtn);

  root.appendChild(toolbar);

  // Editor Container
  const editorContainer = document.createElement('div');
  editorContainer.style.flex = '1';
  editorContainer.style.overflow = 'hidden';
  editorContainer.style.position = 'relative';
  root.appendChild(editorContainer);

  const updatePath = (state: EditorState) => {
    const pos = state.selection.main.head;
    const path = getPath(state, pos, type);
    // Ensure JSON path starts with $
    // Ensure XML path starts with /
    let fullPath = path;
    if (type === 'json') {
      if (!path.startsWith('$')) {
        if (path.startsWith('.')) fullPath = '$' + path;
        else if (path.startsWith('[')) fullPath = '$' + path;
        else if (!path) fullPath = '$';
        else fullPath = '$.' + path; // Safety fallback
      }
    } else {
      if (!path.startsWith('/')) {
        if (!path) fullPath = '/';
        else fullPath = '/' + path;
      }
    }
    pathDisplay.textContent = fullPath;
  };

  const extensions = [
    basicSetup,
    type === 'json' ? json() : xml(),
    search({ top: true }),
    EditorView.updateListener.of((update) => {
      if (update.selectionSet) {
        updatePath(update.state);
      }
    }),
    EditorView.theme({
      '&': { height: '100%' },
      '.cm-scroller': { overflow: 'auto' },
    }),
    EditorView.lineWrapping,
  ];

  new EditorView({
    doc: content,
    extensions,
    parent: editorContainer,
  });
}
