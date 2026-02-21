
import * as vscode from 'vscode';

export interface Dependency {
  name: string;
  version: string;
  range: vscode.Range;
}

export interface PackageParser {
  parse(document: vscode.TextDocument): Promise<Dependency[]>;
}
