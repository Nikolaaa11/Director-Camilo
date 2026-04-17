import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OdontoAPS · Dashboard Analítico Q1 2026',
  description:
    'Dashboard analítico de Odontología APS con estandarización por mix, productividad, coeficiente de variación y reconciliación SIDRA/ALACER. v3.2.',
  keywords: ['odontología', 'APS', 'SIDRA', 'ALACER', 'IAAPS', 'dashboard', 'salud pública'],
  authors: [{ name: 'Cehta Capital' }],
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fafafa',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
