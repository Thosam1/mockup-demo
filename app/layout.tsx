import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Compliance · Demo',
  description: 'Klickbare Demo mit erfundenen Daten',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="de" data-theme-light="false">
      <body data-layer="" data-depth="0">{children}</body>
    </html>
  );
}
