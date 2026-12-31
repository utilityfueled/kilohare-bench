import type { ReactNode } from 'react';

export const metadata = {
  title: 'Kilohare Public Benchmark Report',
  description: 'Deterministic static export benchmark workload',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
