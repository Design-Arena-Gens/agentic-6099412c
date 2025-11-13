import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Zoo Dining Explorer',
  description: 'Interactive map of zoo restaurants with category-based food scores.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
