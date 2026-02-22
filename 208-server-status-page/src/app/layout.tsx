import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Status",
  description: "Real-time service status and incident reporting",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          <header className="mb-8">
             {/* Header content could go here or in page.tsx, but keeping layout clean */}
             <div className="flex justify-between items-center">
                <Link href="/" className="text-2xl font-bold">Service Status</Link>
                <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">Admin</Link>
             </div>
          </header>
          <main>{children}</main>
          <footer className="mt-16 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Service Status Page
          </footer>
        </div>
      </body>
    </html>
  );
}
