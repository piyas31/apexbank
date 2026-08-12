import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Apex Bank | Modern Banking Portal',
  description:
    'A beautiful full-stack banking platform featuring send money, add money, deposits, loans, interactive credit cards, transactions dashboard, and an administrative control panel.',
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
