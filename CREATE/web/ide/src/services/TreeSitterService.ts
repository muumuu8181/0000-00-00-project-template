class TreeSitterService {
  private parser: any = null;
  private isInitializing: boolean = false;

  async init() {
    if (this.parser || this.isInitializing) return;
    this.isInitializing = true;

    try {
      // Dynamic import to handle CJS/ESM interop issues in browser
      const module = await import('web-tree-sitter');
      const Parser = module.default || module;

      await Parser.init({
        locateFile(scriptName: string, scriptDirectory: string) {
          return `https://unpkg.com/web-tree-sitter@0.20.8/${scriptName}`;
        },
      });
      const parser = new Parser();
      const Lang = await Parser.Language.load('https://unpkg.com/tree-sitter-python@0.20.4/tree-sitter-python.wasm');
      parser.setLanguage(Lang);
      this.parser = parser;
      console.log('Tree-sitter initialized');
    } catch (e) {
      console.error('Failed to initialize Tree-sitter:', e);
      this.isInitializing = false;
    }
  }

  parse(code: string) {
    if (!this.parser) return null;
    return this.parser.parse(code);
  }
}

export const treeSitterService = new TreeSitterService();
