export type CommentType = 'TODO' | 'FIXME' | 'HACK';

export interface CommentItem {
    type: CommentType;
    text: string;
    line: number;
    col: number;
}
