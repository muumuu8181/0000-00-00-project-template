import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UUID Generator Webapp",
  description: "Generate and validate UUIDs, ULIDs, and NanoIDs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`antialiased min-h-screen bg-background font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
