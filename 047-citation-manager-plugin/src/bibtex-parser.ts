// @ts-ignore
import bibtexParser from 'bibtex-parser';
import { Citation } from './types';

/**
 * Parses a BibTeX string into a list of Citation objects.
 * @param bibtex The BibTeX string to parse.
 * @returns An array of Citation objects.
 */
export function parseBibTeX(bibtex: string): Citation[] {
    if (!bibtex || bibtex.trim() === '') {
        return [];
    }

    try {
        const parsed = bibtexParser(bibtex);
        if (!parsed) return [];

        return Object.keys(parsed).map(key => {
            const entry = parsed[key];
            return {
                id: key,
                type: entry.entryType ? entry.entryType.toLowerCase() : 'misc',
                title: entry.TITLE || entry.title || 'Untitled',
                author: entry.AUTHOR || entry.author || 'Unknown',
                year: entry.YEAR || entry.year || '',
                journal: entry.JOURNAL || entry.journal || '',
                doi: entry.DOI || entry.doi || '',
                url: entry.URL || entry.url || '',
                bibtex: bibtex // Storing the raw input for reference
            };
        });
    } catch (e) {
        console.error("BibTeX parsing error:", e);
        return [];
    }
}
