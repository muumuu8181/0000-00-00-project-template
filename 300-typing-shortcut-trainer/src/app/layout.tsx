import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from 'next/link';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Typing Shortcut Trainer",
  description: "Master VS Code, Vim, and Emacs shortcuts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <header className="border-b p-4 bg-card">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/" className="text-xl font-bold flex items-center gap-2">
                        ⌨️ Shortcut Trainer
                    </Link>
                    <nav className="flex gap-4">
                        <Link href="/" className="hover:text-primary transition-colors">Dashboard</Link>
                        <Link href="/custom" className="hover:text-primary transition-colors">Custom Sets</Link>
                    </nav>
                </div>
            </header>
            <main className="flex-grow container mx-auto p-4 md:p-8">
                {children}
            </main>
            <footer className="border-t p-4 text-center text-sm text-muted-foreground bg-muted/20">
                <p>Typing Shortcut Trainer &copy; {new Date().getFullYear()}</p>
            </footer>
        </div>
      </body>
    </html>
  );
}
