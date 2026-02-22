import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Marketing Analytics Dashboard",
  description: "Campaign performance, funnels, and attribution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.className, "min-h-screen bg-gray-50")}>
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="container mx-auto flex h-14 items-center px-4">
              <div className="mr-4 flex">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                  <span className="font-bold sm:inline-block">
                    Marketing Dashboard
                  </span>
                </Link>
                <nav className="flex items-center gap-6 text-sm font-medium">
                  <Link
                    href="/"
                    className="transition-colors hover:text-foreground/80 text-foreground/60"
                  >
                    Overview
                  </Link>
                  <Link
                    href="/campaigns"
                    className="transition-colors hover:text-foreground/80 text-foreground/60"
                  >
                    Campaigns
                  </Link>
                  <Link
                    href="/attribution"
                    className="transition-colors hover:text-foreground/80 text-foreground/60"
                  >
                    Attribution
                  </Link>
                </nav>
              </div>
            </div>
          </header>
          <main className="flex-1 container mx-auto py-6 px-4">{children}</main>
        </div>
      </body>
    </html>
  );
}
