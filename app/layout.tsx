import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '6 Human Needs Assessment',
  description: 'Discover which of the 6 Human Needs drive you most.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
