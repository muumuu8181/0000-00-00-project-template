import './globals.css';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Code Snippet Manager',
  description: 'Manage your code snippets efficiently',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
