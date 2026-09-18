import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PokerScrum — Planning Poker sin fricción",
  description: "Crea una sala, comparte el enlace y estima historias con tu equipo en tiempo real.",
  applicationName: "PokerScrum",
};

const themeScript = `
  try {
    const saved = localStorage.getItem('reveal-theme');
    const theme = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) { document.documentElement.dataset.theme = 'dark'; }
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
