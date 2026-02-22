'use client';
import MDEditor from '@uiw/react-md-editor';

export default function MdEditorClient({ value, onChange }: any) {
    return <MDEditor value={value} onChange={onChange} height="100%" />;
}

export function MarkdownPreview({ source }: any) {
    return <MDEditor.Markdown source={source} style={{ whiteSpace: 'pre-wrap' }} />;
}
