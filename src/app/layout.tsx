import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import { chosenTheme, FRAME } from '@/lib/theme';
import './globals.css';

// Both fonts are cut down to the letters the panel uses, ₹ included.
const inter = localFont({ src: './fonts/inter-body.woff2', weight: '400 700', variable: '--font-inter', display: 'swap' });
const tight = localFont({ src: './fonts/inter-tight-head.woff2', weight: '450 700', variable: '--font-tight', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'WebFarm', template: '%s, WebFarm' },
  description: 'The WebFarm admin panel.',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: 'WebFarm', statusBarStyle: 'black-translucent' },
  icons: { apple: '/apple-touch-icon.png' },
};

const theme = async () => chosenTheme((await cookies()).get('wf_theme')?.value);

export async function generateViewport(): Promise<Viewport> {
  const chosen = await theme();
  return {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    themeColor: chosen ? FRAME[chosen] : [{ media: '(prefers-color-scheme: light)', color: FRAME.light }, { media: '(prefers-color-scheme: dark)', color: FRAME.dark }],
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-theme={(await theme()) ?? undefined} className={`${inter.variable} ${tight.variable}`}>
      <body>{children}</body>
    </html>
  );
}
