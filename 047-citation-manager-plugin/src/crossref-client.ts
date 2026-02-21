import { Citation } from './types';
import { parseBibTeX } from './bibtex-parser';

export class CrossRefClient {
    private email: string;

    constructor(email: string = "citation-manager@example.com") {
        this.email = email;
    }

    /**
     * Fetches a citation from CrossRef by DOI.
     * @param doi The DOI to look up.
     * @returns A Promise resolving to a Citation or null.
     */
    async getCitationByDOI(doi: string): Promise<Citation | null> {
        const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}/transform/application/x-bibtex`;
        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': `ObsidianCitationManager/1.0 (mailto:${this.email})`
                }
            });

            if (!response.ok) {
                console.warn(`CrossRef returned ${response.status} for DOI: ${doi}`);
                return null;
            }

            const bibtex = await response.text();
            const citations = parseBibTeX(bibtex);
            if (citations.length > 0) {
                return citations[0];
            }
            return null;
        } catch (e) {
            console.error("CrossRef fetch error:", e);
            return null;
        }
    }
}
