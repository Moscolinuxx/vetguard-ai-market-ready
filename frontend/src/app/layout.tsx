import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VetGuard AI',
  description: 'Machine-learning-based screening system for zoonotic diseases in dogs.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
