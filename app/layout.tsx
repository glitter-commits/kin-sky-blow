import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import NavLinks from '../components/NavLinks';
import './style.css';

export const metadata: Metadata = {
  title: { default: 'Written in the Stars — free astrology tools', template: '%s · Written in the Stars' },
  description: 'Free, private astrology and numerology tools in plain English. Birth charts, transits, compatibility and more. No signup, no paywall.',
};

export const viewport: Viewport = { themeColor: '#0b0d1a', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <Link href="/" className="brand"><span aria-hidden>✦</span> Written in the Stars</Link>
          <p className="tagline">Astrology &amp; numerology, in plain English</p>
        </header>
        <main id="main">
          {children}
          <footer className="site-footer">
            <p>Astrology is a symbolic language for reflection. It isn’t science, and it isn’t a substitute for medical, legal, financial or psychological advice.</p>
            <p>Your details never leave your device. <Link href="/about">How this works</Link> · <Link href="/readings">Personal readings</Link></p>
          </footer>
        </main>
        <NavLinks />
      </body>
    </html>
  );
}
