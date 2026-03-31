
import * as vscode from 'vscode';
import { PackageParser, Dependency } from '../parsers/PackageParser';
import { NpmParser } from '../parsers/NpmParser';
import { PipParser } from '../parsers/PipParser';
import { CargoParser } from '../parsers/CargoParser';
import { ApiService, SizeResult } from '../services/ApiService';
import { BundlePhobiaService } from '../services/BundlePhobiaService';
import { PypiService } from '../services/PypiService';
import { CratesService } from '../services/CratesService';

class DependencyCodeLens extends vscode.CodeLens {
  constructor(range: vscode.Range, public packageInfo: Dependency, public type: 'npm' | 'pip' | 'cargo') {
    super(range);
  }
}

export class DependencySizeLensProvider implements vscode.CodeLensProvider {
  private npmParser = new NpmParser();
  private pipParser = new PipParser();
  private cargoParser = new CargoParser();

  private npmService = new BundlePhobiaService();
  private pypiService = new PypiService();
  private cratesService = new CratesService();

  // Simple in-memory cache: key -> SizeResult
  private cache: Map<string, SizeResult> = new Map();

  async provideCodeLenses(document: vscode.TextDocument, token: vscode.CancellationToken): Promise<vscode.CodeLens[]> {
    const fileName = document.fileName.toLowerCase();
    let parser: PackageParser | null = null;
    let type: 'npm' | 'pip' | 'cargo' | null = null;

    if (fileName.endsWith('package.json')) {
      parser = this.npmParser;
      type = 'npm';
    } else if (fileName.endsWith('requirements.txt')) {
      parser = this.pipParser;
      type = 'pip';
    } else if (fileName.endsWith('cargo.toml')) {
      parser = this.cargoParser;
      type = 'cargo';
    }

    if (!parser || !type) {
      return [];
    }

    try {
      const dependencies = await parser.parse(document);
      return dependencies.map(dep => new DependencyCodeLens(dep.range, dep, type!));
    } catch (e) {
      console.error('Failed to parse dependencies:', e);
      return [];
    }
  }

  async resolveCodeLens(codeLens: vscode.CodeLens, token: vscode.CancellationToken): Promise<vscode.CodeLens> {
    if (!(codeLens instanceof DependencyCodeLens)) {
      return codeLens;
    }

    const depLens = codeLens as DependencyCodeLens;
    const { name, version } = depLens.packageInfo;
    const type = depLens.type;
    const cacheKey = `${type}:${name}@${version || 'latest'}`;

    let result = this.cache.get(cacheKey);

    if (!result) {
      try {
        let service: ApiService;
        switch (type) {
          case 'npm': service = this.npmService; break;
          case 'pip': service = this.pypiService; break;
          case 'cargo': service = this.cratesService; break;
          default: return codeLens;
        }

        result = await service.getPackageSize(name, version);
        this.cache.set(cacheKey, result);
      } catch (error) {
        // If error, return a lens with error message
        depLens.command = {
          title: '⚠️ Unknown size',
          command: ''
        };
        return depLens;
      }
    }

    if (token.isCancellationRequested) {
      return depLens;
    }

    if (result) {
      const sizeStr = this.formatSize(result.size);
      const gzipStr = result.gzip ? ` (gzip: ${this.formatSize(result.gzip)})` : '';

      // Check threshold (configurable? For now hardcoded or read from config if possible)
      // Mocking config reading:
      const config = vscode.workspace.getConfiguration('dependencySizeLens');
      const threshold = config.get('sizeThreshold', 500 * 1024); // Default 500KB warning.

      let title = `${sizeStr}${gzipStr}`;
      if (result.size > threshold) {
         title = `⚠️ ${title} - Consider lighter alternatives`;
      }

      depLens.command = {
        title: title,
        command: ''
      };
    }

    return depLens;
  }

  private formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }
}
