import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Note Taking App",
  description: "A rich markdown note taking app",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const notebooks = await prisma.notebook.findMany();
  const tags = await prisma.tag.findMany();

  return (
    <html lang="en">
      <body
        className={`antialiased flex h-screen overflow-hidden bg-background text-foreground`}
      >
        <Sidebar notebooks={notebooks} tags={tags} />
        <main className="flex-1 overflow-hidden flex flex-col">
            {children}
        </main>
      </body>
    </html>
  );
}
