import { Plugin, Notice, Editor } from 'obsidian';
import { DOISearchModal } from './citation-modal';
import { CrossRefClient } from './crossref-client';

export default class CitationManagerPlugin extends Plugin {
    client!: CrossRefClient;

    async onload() {
        console.log('Loading Citation Manager Plugin');
        this.client = new CrossRefClient();

        this.addCommand({
            id: 'insert-citation-doi',
            name: 'Insert Citation by DOI',
            editorCallback: (editor: Editor) => {
                new DOISearchModal(this.app, async (doi) => {
                    new Notice(`Fetching citation for ${doi}...`);
                    try {
                        const citation = await this.client.getCitationByDOI(doi);
                        if (citation) {
                            // Use the ID from parsed BibTeX or fallback to DOI
                            const citeKey = citation.id || doi;

                            // Insert Pandoc-style citation key
                            const text = `[@${citeKey}]`;
                            editor.replaceSelection(text);

                            new Notice(`Inserted citation: ${citation.title}`);
                        } else {
                            new Notice(`Failed to find citation for DOI: ${doi}`);
                        }
                    } catch (error) {
                        console.error(error);
                        new Notice('Error fetching citation.');
                    }
                }).open();
            }
        });
    }

    onunload() {
        console.log('Unloading Citation Manager Plugin');
    }
}
