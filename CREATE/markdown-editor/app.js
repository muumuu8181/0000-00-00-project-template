import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { markdown } from "@codemirror/lang-markdown";
import { keymap } from "@codemirror/view";
import { defaultKeymap } from "@codemirror/commands";
import { oneDark } from "@codemirror/theme-one-dark";

import { marked } from "marked";
import katex from "katex";
import renderMathInElement from "katex/contrib/auto-render";
import "katex/dist/katex.min.css";

// DOM Elements
const editorElement = document.getElementById("editor");
const previewElement = document.getElementById("preview");

// Toolbar Buttons
const btnImage = document.getElementById("btn-image");
const btnTable = document.getElementById("btn-table");
const btnMath = document.getElementById("btn-math");
const btnExportMd = document.getElementById("btn-export-md");
const btnExportHtml = document.getElementById("btn-export-html");

// KaTeX Options
const katexOptions = {
    delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false},
        {left: '\\(', right: '\\)', display: false},
        {left: '\\[', right: '\\]', display: true}
    ],
    throwOnError: false
};

// Initial Content
const initialContent = `# Markdownエディタへようこそ

これはリアルタイムプレビュー対応のMarkdownエディタです。

- **太字** や *斜体*
- [リンク](https://example.com)
- リスト
- 表
- KaTeXによる数式

## 数式の例

インライン数式: $E = mc^2$

ブロック数式:
$$
\\int_{-\\infty}^\\infty e^{-x^2} dx = \\sqrt{\\pi}
$$

## 表の例

| 機能 | 対応状況 |
| :--- | :---: |
| Markdown | ✅ |
| 数式 | ✅ |
| 画像 | ✅ |

自由に編集してみてください！
`;

// Setup CodeMirror
const updateListener = EditorView.updateListener.of((update) => {
    if (update.docChanged) {
        renderPreview(update.state.doc.toString());
    }
});

const state = EditorState.create({
    doc: initialContent,
    extensions: [
        basicSetup,
        keymap.of(defaultKeymap),
        markdown(),
        oneDark,
        updateListener,
        EditorView.lineWrapping
    ]
});

const view = new EditorView({
    state: state,
    parent: editorElement
});

// Render Preview Function
function renderPreview(markdownText) {
    // 1. Parse Markdown
    const html = marked.parse(markdownText);

    // 2. Update DOM
    previewElement.innerHTML = html;

    // 3. Render Math
    renderMathInElement(previewElement, katexOptions);
}

// Initial Render
renderPreview(initialContent);

// Toolbar Actions
function insertTextAtCursor(text, cursorOffset = 0) {
    const selection = view.state.selection.main;
    const transaction = view.state.update({
        changes: {from: selection.from, to: selection.to, insert: text},
        selection: {anchor: selection.from + text.length + cursorOffset}
    });
    view.dispatch(transaction);
    view.focus();
}

btnImage.addEventListener("click", () => {
    const url = prompt("画像のURLを入力してください:", "https://via.placeholder.com/150");
    if (url) {
        insertTextAtCursor(`![Image Alt](${url})`);
    }
});

btnTable.addEventListener("click", () => {
    const tableTemplate = `
| Header 1 | Header 2 |
| :--- | :--- |
| Row 1 | Data 1 |
| Row 2 | Data 2 |
`;
    insertTextAtCursor(tableTemplate);
});

btnMath.addEventListener("click", () => {
    const mathTemplate = `\n$$\n x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \n$$\n`;
    insertTextAtCursor(mathTemplate); // Cursor at end
});

btnExportMd.addEventListener("click", () => {
    const blob = new Blob([view.state.doc.toString()], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.md";
    a.click();
    URL.revokeObjectURL(url);
});

btnExportHtml.addEventListener("click", () => {
    const content = previewElement.innerHTML;
    const fullHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Exported Markdown</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.28/dist/katex.min.css">
<style>
body { font-family: system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
img { max-width: 100%; }
table { border-collapse: collapse; width: 100%; margin-bottom: 1em; }
th, td { border: 1px solid #ddd; padding: 8px; }
tr:nth-child(even) { background-color: #f2f2f2; }
blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 1em; color: #666; }
pre { background: #f4f4f4; padding: 1em; overflow-x: auto; }
</style>
</head>
<body>
${content}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.html";
    a.click();
    URL.revokeObjectURL(url);
});
