import Link from 'next/link';
import { Note } from '@prisma/client';

export default function NoteList({ notes }: { notes: Note[] }) {
    return (
      <div className="flex-1 overflow-y-auto grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-max pr-2">
        {notes.map((note) => (
          <Link key={note.id} href={`/notes/${note.id}`} className="border p-4 rounded-lg hover:shadow-lg transition-shadow bg-card text-card-foreground h-48 flex flex-col relative group">
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold truncate pr-6 text-lg">{note.title || "Untitled"}</h3>
                {note.isPinned && <span className="text-yellow-500 text-lg absolute top-4 right-4">📌</span>}
            </div>
            <div className="text-sm text-muted-foreground line-clamp-4 flex-1 overflow-hidden prose prose-sm">
                {note.content}
            </div>
            <div className="text-xs text-muted-foreground mt-2 pt-2 border-t">
                {new Date(note.updatedAt).toLocaleDateString()}
            </div>
          </Link>
        ))}
        {notes.length === 0 && (
            <div className="col-span-full text-center text-muted-foreground mt-10">
                <p>No notes found. Create one to get started!</p>
            </div>
        )}
      </div>
    );
}
