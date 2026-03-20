import { CommentItem, CommentType } from './comment';

export class TextParser {
    public parse(text: string): CommentItem[] {
        const comments: CommentItem[] = [];
        const lines = text.split(/\r?\n/);

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const regex = /\b(TODO|FIXME|HACK)(\s*:\s*|\s+)(.*)/g;
            let match;

            while ((match = regex.exec(line)) !== null) {
                if (match.length >= 4) {
                    comments.push({
                        type: match[1] as CommentType,
                        text: match[3].trim(),
                        line: i,
                        col: match.index
                    });
                }
            }
        }
        return comments;
    }
}
