import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Editor from "@/components/Editor";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: { id },
    include: { tags: true },
  });

  if (!note) notFound();

  const notebooks = await prisma.notebook.findMany();

  return <Editor note={note} notebooks={notebooks} />;
}
