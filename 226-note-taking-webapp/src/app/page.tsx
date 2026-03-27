import { prisma } from "@/lib/db";
import Link from "next/link";
import { createNote } from "./actions";
import NoteList from "@/components/NoteList";

export default async function Home({ searchParams }: { searchParams: Promise<{ notebookId?: string; q?: string; tagId?: string }> }) {
  const { notebookId, q, tagId } = await searchParams;

  const where: any = {};
  if (notebookId) {
    where.notebookId = notebookId;
  }
  if (tagId) {
    where.tags = {
      some: {
        id: tagId,
      },
    };
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { content: { contains: q } },
    ];
  }

  const notes = await prisma.note.findMany({
    where,
    orderBy: [
      { isPinned: "desc" },
      { updatedAt: "desc" },
    ],
  });

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Notes</h1>
        <form action={createNote}>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90 transition-colors">
            + New Note
          </button>
        </form>
      </div>

      <div className="mb-6">
          <form className="relative">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search notes..."
                className="w-full p-2 pl-4 border rounded shadow-sm focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none"
              />
              {notebookId && <input type="hidden" name="notebookId" value={notebookId} />}
              {tagId && <input type="hidden" name="tagId" value={tagId} />}
          </form>
      </div>

      <NoteList notes={notes} />
    </div>
  );
}
