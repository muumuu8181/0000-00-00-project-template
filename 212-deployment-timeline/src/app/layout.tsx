import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deployment Timeline",
  description: "Visualize deployment history",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
