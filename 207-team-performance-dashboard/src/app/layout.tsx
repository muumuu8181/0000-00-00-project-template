import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Team Performance Dashboard",
  description: "Dashboard for visualizing team metrics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50/50 p-8">
          <div className="mx-auto max-w-7xl space-y-8">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
