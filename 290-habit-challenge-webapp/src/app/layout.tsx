import type { Metadata } from "next";
import "./globals.css";
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Habit Challenge",
  description: "30-Day Habit Challenge App",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col">
        <header className="border-b bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Habit Challenge
            </h1>
            <nav>
              <ul className="flex gap-4 text-sm font-medium">
                <li><Link href="/" className="hover:text-blue-600 transition-colors">Home</Link></li>
                {/* Add more links later */}
              </ul>
            </nav>
          </div>
        </header>
        <main className="flex-1 container mx-auto px-4 py-8">
          {children}
        </main>
        <footer className="border-t py-6 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Habit Challenge App
        </footer>
      </body>
    </html>
  );
}
