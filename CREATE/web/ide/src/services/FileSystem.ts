export interface File {
  name: string;
  content: string;
  language: string;
}

export class FileSystem {
  private files: Record<string, File>;

  constructor() {
    this.files = {
      'main.py': {
        name: 'main.py',
        content: 'print("Hello from Python!")\nimport sys\nprint(sys.version)',
        language: 'python'
      },
      'utils.py': {
        name: 'utils.py',
        content: 'def add(a, b):\n    return a + b\n',
        language: 'python'
      },
      'README.md': {
        name: 'README.md',
        content: '# Web IDE\n\nA simple web-based IDE.',
        language: 'markdown'
      }
    };
  }

  getFiles(): Record<string, File> {
    return this.files;
  }

  getFile(name: string): File | undefined {
    return this.files[name];
  }

  saveFile(name: string, content: string): void {
    if (this.files[name]) {
      this.files[name].content = content;
    }
  }

  createFile(name: string, content: string = ''): void {
    this.files[name] = {
      name,
      content,
      language: name.endsWith('.py') ? 'python' : 'plaintext'
    };
  }
}

export const fileSystem = new FileSystem();
