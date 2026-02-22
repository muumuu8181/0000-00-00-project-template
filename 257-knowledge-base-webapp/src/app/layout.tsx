import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { BookOpen, PlusCircle } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Team Knowledge Base",
  description: "Internal documentation and articles",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
          <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-gray-950/95 dark:border-gray-800">
            <div className="container flex h-14 items-center">
              <div className="mr-4 hidden md:flex">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                  <BookOpen className="h-6 w-6" />
                  <span className="hidden font-bold sm:inline-block">
                    Knowledge Base
                  </span>
                </Link>
                <nav className="flex items-center space-x-6 text-sm font-medium">
                  <Link
                    href="/"
                    className="transition-colors hover:text-foreground/80 text-foreground/60"
                  >
                    Articles
                  </Link>
                </nav>
              </div>
              <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                <div className="w-full flex-1 md:w-auto md:flex-none">
                  {/* Search can go here globally or in the page */}
                </div>
                <nav className="flex items-center space-x-2">
                  <Link href="/articles/new">
                    <Button size="sm" className="h-8">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      New Article
                    </Button>
                  </Link>
                </nav>
              </div>
            </div>
          </header>
          <main className="flex-1 container py-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
