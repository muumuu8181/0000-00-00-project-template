import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

// Using system font instead of Google fonts to avoid network dependency in this environment if possible,
// or stick to Inter if I can import it. Next.js usually optimizes fonts.
// To be safe and simple, I'll use a standard font stack via Tailwind's 'font-sans'.

export const metadata: Metadata = {
  title: "API Latency Monitor",
  description: "Monitor API endpoint latency p50/p95/p99",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn("min-h-screen bg-background font-sans antialiased")}>
        <main className="container mx-auto p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
