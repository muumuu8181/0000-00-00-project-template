export class Plugin {
    app: any;
    manifest: any;
    constructor(app: any, manifest: any) {
        this.app = app;
        this.manifest = manifest;
    }
    onload() {}
    onunload() {}
    addCommand() {}
    registerMarkdownCodeBlockProcessor() {}
    registerMarkdownPostProcessor() {}
}

export class Notice {
    constructor(message: string, duration?: number) {}
}

export class Modal {
    app: any;
    contentEl: HTMLElement;
    constructor(app: any) {
        this.app = app;
        this.contentEl = {
            createEl: () => ({
                createEl: () => {},
                setText: () => {},
                appendChild: () => {},
            }),
            empty: () => {}
        } as any;
    }
    onOpen() {}
    onClose() {}
    open() { this.onOpen(); }
    close() { this.onClose(); }
}

export class Setting {
    settingEl: HTMLElement;
    constructor(containerEl: HTMLElement) {
        this.settingEl = {} as any;
    }
    setName(name: string) { return this; }
    setDesc(desc: string) { return this; }
    addText(cb: any) { cb({ onChange: () => ({ setPlaceholder: () => {} }) }); return this; }
    addButton(cb: any) { cb({ setButtonText: () => ({ setCta: () => ({ onClick: () => {} }) }) }); return this; }
}

export class Editor {}
export class MarkdownView {}
export class MarkdownFileInfo {}
export class App {}
