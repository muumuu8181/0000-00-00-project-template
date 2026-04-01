import { App, Modal, Setting } from 'obsidian';

export class DOISearchModal extends Modal {
    result: string;
    onSubmit: (result: string) => void;

    constructor(app: App, onSubmit: (result: string) => void) {
        super(app);
        this.onSubmit = onSubmit;
        this.result = "";
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h2", { text: "Search Citation by DOI" });

        new Setting(contentEl)
            .setName("DOI")
            .setDesc("Enter the Digital Object Identifier (e.g., 10.1145/3411764.3445510)")
            .addText((text) =>
                text.onChange((value) => {
                    this.result = value;
                })
                .setPlaceholder("10.xxx/yyy")
            );

        new Setting(contentEl)
            .addButton((btn) =>
                btn
                    .setButtonText("Fetch Citation")
                    .setCta()
                    .onClick(() => {
                        this.close();
                        if (this.result) {
                            this.onSubmit(this.result);
                        }
                    }));
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}
