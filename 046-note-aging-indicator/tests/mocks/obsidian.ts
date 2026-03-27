export class TAbstractFile {}

export class TFile extends TAbstractFile {
    stat: { mtime: number };
    path: string;
    constructor() {
        super();
        this.stat = { mtime: 0 };
        this.path = '';
    }
}

export class App {
    workspace: any;
    vault: any;
    constructor() {
        this.workspace = {
            getLeavesOfType: () => [],
            onLayoutReady: (cb: any) => cb(),
            on: () => {},
        };
        this.vault = {
            on: () => {},
        };
    }
}

export class Plugin {
    app: App;
    constructor(app: App) {
        this.app = app;
    }
    loadData() { return Promise.resolve({}); }
    saveData() { return Promise.resolve(); }
    addSettingTab() {}
    registerEvent() {}
}

export class PluginSettingTab {
    constructor(app: any, plugin: any) {}
    display() {}
}

export class Setting {
    constructor(containerEl: HTMLElement) {}
    setName() { return this; }
    setDesc() { return this; }
    addText(cb: any) {
        cb({
            setPlaceholder: () => ({
                setValue: () => ({
                    onChange: () => {}
                })
            })
        });
        return this;
    }
}

export class WorkspaceLeaf {
    view: any;
}
