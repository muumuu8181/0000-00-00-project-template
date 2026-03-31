import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "Unit Converter Webapp",
  description: "Comprehensive unit converter",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased flex flex-col min-h-screen bg-slate-50 text-slate-900">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
            {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
