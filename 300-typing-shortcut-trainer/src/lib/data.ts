import { ShortcutSet } from './types';

export const VSCODE_SHORTCUTS: ShortcutSet = {
  id: 'vscode-default',
  name: 'VS Code Default',
  platform: 'vscode',
  shortcuts: [
    { id: 'vc-1', action: 'Command Palette', keys: 'Ctrl+Shift+P' },
    { id: 'vc-2', action: 'Quick Open', keys: 'Ctrl+P' },
    { id: 'vc-3', action: 'Toggle Sidebar', keys: 'Ctrl+B' },
    { id: 'vc-4', action: 'Toggle Terminal', keys: 'Ctrl+`' },
    { id: 'vc-5', action: 'Comment Line', keys: 'Ctrl+/' },
    { id: 'vc-6', action: 'Find', keys: 'Ctrl+F' },
    { id: 'vc-7', action: 'Replace', keys: 'Ctrl+H' },
  ]
};

export const VIM_SHORTCUTS: ShortcutSet = {
  id: 'vim-basic',
  name: 'Vim Basic',
  platform: 'vim',
  shortcuts: [
    { id: 'vim-1', action: 'Save', keys: ':w' },
    { id: 'vim-2', action: 'Quit', keys: ':q' },
    { id: 'vim-3', action: 'Insert Mode', keys: 'i' },
    { id: 'vim-4', action: 'Visual Mode', keys: 'v' },
    { id: 'vim-5', action: 'Go to end of file', keys: 'G' },
    { id: 'vim-6', action: 'Go to start of file', keys: 'gg' },
    { id: 'vim-7', action: 'Delete line', keys: 'dd' },
  ]
};

export const EMACS_SHORTCUTS: ShortcutSet = {
  id: 'emacs-basic',
  name: 'Emacs Basic',
  platform: 'emacs',
  shortcuts: [
    { id: 'em-1', action: 'Save File', keys: 'C-x C-s' },
    { id: 'em-2', action: 'Find File', keys: 'C-x C-f' },
    { id: 'em-3', action: 'Close Buffer', keys: 'C-x k' },
    { id: 'em-4', action: 'Exit Emacs', keys: 'C-x C-c' },
    { id: 'em-5', action: 'Undo', keys: 'C-/' },
    { id: 'em-6', action: 'Cancel', keys: 'C-g' },
    { id: 'em-7', action: 'Search Forward', keys: 'C-s' },
  ]
};

export const PREDEFINED_SETS: ShortcutSet[] = [
  VSCODE_SHORTCUTS,
  VIM_SHORTCUTS,
  EMACS_SHORTCUTS
];
