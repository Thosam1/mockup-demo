import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Compliance · Demo',
  description: 'Klickbare Demo mit erfundenen Daten',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="de" data-theme-light="false" suppressHydrationWarning>
      <head>
        {/* Before the first paint, so a saved light theme does not flash dark. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.theme==='light')document.documentElement.dataset.themeLight='true'}catch{}" }} />
      </head>
      <body data-layer="" data-depth="0">{children}</body>
    </html>
  );
}
