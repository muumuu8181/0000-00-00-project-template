import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenAPI Preview Webapp",
  description: "Preview, Validate, and Diff OpenAPI specifications",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
