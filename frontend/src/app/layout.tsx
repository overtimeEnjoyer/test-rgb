import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'RGB CRM',
  description: 'Clients and deals CRUD app',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
