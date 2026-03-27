import Link from 'next/link';
import { Notebook, Tag } from '@prisma/client';
import CreateNotebookForm from './CreateNotebookForm';

interface SidebarProps {
  notebooks: Notebook[];
  tags: Tag[];
}

export default function Sidebar({ notebooks, tags }: SidebarProps) {
  return (
    <aside className="w-64 bg-muted border-r p-4 flex flex-col h-full shrink-0">
      <h1 className="text-xl font-bold mb-6">
        <Link href="/">Notes App</Link>
      </h1>

      <div className="flex-1 overflow-y-auto">
        <div className="mb-6">
          <Link href="/" className="block p-2 hover:bg-accent rounded mb-1">
            All Notes
          </Link>
        </div>

        <h2 className="text-sm font-semibold text-muted-foreground mb-2">Notebooks</h2>
        <ul className="space-y-1 mb-4">
          {notebooks.map((nb) => (
            <li key={nb.id}>
              <Link href={`/?notebookId=${nb.id}`} className="block p-2 hover:bg-accent rounded text-sm truncate">
                # {nb.name}
              </Link>
            </li>
          ))}
        </ul>
        <CreateNotebookForm />

        <h2 className="text-sm font-semibold text-muted-foreground mt-6 mb-2">Tags</h2>
        <ul className="space-y-1 mb-4">
          {tags.map((tag) => (
            <li key={tag.id}>
              <Link href={`/?tagId=${tag.id}`} className="block p-2 hover:bg-accent rounded text-sm truncate">
                # {tag.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
