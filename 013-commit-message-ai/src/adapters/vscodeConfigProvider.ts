import * as vscode from 'vscode';
import { ConfigProvider } from '../services/configService';

export class VSCodeConfigProvider implements ConfigProvider {
    get<T>(section: string): T | undefined {
        return vscode.workspace.getConfiguration('commitMessageAi').get<T>(section);
    }
}
