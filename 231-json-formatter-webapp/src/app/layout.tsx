import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JSON Formatter",
  description: "Format, Validate, and Diff JSON",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
