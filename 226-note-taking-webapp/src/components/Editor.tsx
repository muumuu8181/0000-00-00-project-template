'use client'

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Note, Notebook, Tag } from "@prisma/client";
import { updateNote, deleteNote, togglePin } from "@/app/actions";
import { useRouter } from "next/navigation";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

const MdEditorClient = dynamic(() => import("./MdEditorClient"), { ssr: false });
const MarkdownPreview = dynamic(() => import("./MdEditorClient").then(mod => mod.MarkdownPreview), { ssr: false });

interface NoteWithTags extends Note {
  tags: Tag[];
}

interface EditorProps {
  note: NoteWithTags;
  notebooks: Notebook[];
}

export default function Editor({ note, notebooks }: EditorProps) {
  const [content, setContent] = useState(note.content || "");
  const [title, setTitle] = useState(note.title || "");
  const [tagsInput, setTagsInput] = useState(note.tags.map(t => t.name).join(", "));
  const router = useRouter();

  // Update server on change (debounced)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (content !== note.content || title !== note.title) {
        updateNote(note.id, { content, title });
      }
    }, 1000);

    return () => clearTimeout(handler);
  }, [content, title, note.id, note.content, note.title]);

  // Sync tags input when note.tags changes from server (e.g. after revalidation)
  useEffect(() => {
      // Only update if not focused? Hard to track focus easily.
      // But revalidation happens after save.
      // If we saved, the new tags should match input roughly.
      // We'll trust the user input if they are typing.
      // But if we just loaded or revalidated, we want to show current state.
      // Let's compare loosely.
      const currentInputTags = tagsInput.split(",").map(t => t.trim()).filter(Boolean).sort().join(",");
      const serverTags = note.tags.map(t => t.name).sort().join(",");
      if (currentInputTags !== serverTags) {
         setTagsInput(note.tags.map(t => t.name).join(", "));
      }
  }, [note.tags]);

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this note?")) {
      await deleteNote(note.id);
      router.push("/");
    }
  };

  const handlePin = async () => {
      await togglePin(note.id, !note.isPinned);
      router.refresh();
  };

  const handleNotebookChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      await updateNote(note.id, { notebookId: e.target.value || null });
      router.refresh();
  };

  const saveTags = async () => {
      const tags = tagsInput.split(",").map(t => t.trim()).filter(Boolean);
      // Only update if changed
      const currentTags = note.tags.map(t => t.name).sort();
      const newTags = [...tags].sort();
      if (JSON.stringify(currentTags) !== JSON.stringify(newTags)) {
          await updateNote(note.id, { tags });
          // Force refresh to update Sidebar
          router.refresh();
      }
  };

  const exportMarkdown = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'Untitled'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-full p-4" data-color-mode="light">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-4 print:hidden">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-2xl font-bold bg-transparent border-none focus:outline-none flex-grow min-w-[200px]"
          placeholder="Untitled Note"
        />

        <div className="flex items-center gap-2 flex-wrap">
           <select
             value={note.notebookId || ""}
             onChange={handleNotebookChange}
             className="border rounded p-2 text-sm bg-background max-w-[150px]"
           >
             <option value="">No Notebook</option>
             {notebooks.map(nb => (
               <option key={nb.id} value={nb.id}>{nb.name}</option>
             ))}
           </select>

           <button
             onClick={handlePin}
             className={`p-2 rounded text-sm border ${note.isPinned ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 'bg-background hover:bg-accent'}`}
           >
             {note.isPinned ? 'Pinned' : 'Pin'}
           </button>

           <button onClick={exportMarkdown} className="p-2 rounded text-sm border bg-background hover:bg-accent">
             MD
           </button>

           <button onClick={exportPDF} className="p-2 rounded text-sm border bg-background hover:bg-accent">
             PDF
           </button>

           <button onClick={handleDelete} className="p-2 rounded text-sm border border-red-200 text-red-600 hover:bg-red-50">
             Delete
           </button>
        </div>
      </div>

      <div className="flex gap-2 mb-4 items-center print:hidden">
         <span className="text-sm text-muted-foreground">Tags:</span>
         <input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            onBlur={saveTags}
            onKeyDown={(e) => { if (e.key === 'Enter') { saveTags(); e.currentTarget.blur(); } }}
            className="border-b focus:outline-none text-sm flex-1 bg-transparent"
            placeholder="tag1, tag2 (comma separated)"
         />
       </div>

      <div className="flex-1 border rounded-lg overflow-hidden print:hidden">
        <MdEditorClient value={content} onChange={(val: string) => setContent(val || "")} />
      </div>

      <div className="hidden print:block prose max-w-none p-8">
            <h1 className="mb-4 text-3xl font-bold">{title}</h1>
            <MarkdownPreview source={content} />
      </div>
    </div>
  );
}
