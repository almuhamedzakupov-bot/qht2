import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { isLocale, locales } from '@/i18n/config';
import { getDict } from '@/i18n/dictionaries';
import { I18nProvider } from '@/i18n/I18nProvider';
import { SessionProvider } from '@/components/SessionProvider';
import { ScoutProvider } from '@/components/ScoutProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = { title: 'QAZAQ HOCKEY TALENT', description: 'Hockey talent discovery and scouting platform' };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default function LangLayout({ children, params }: { children: React.ReactNode; params: { lang: string } }) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang;
  return (
    <html lang={lang}>
      <body>
        <I18nProvider lang={lang} dict={getDict(lang)}>
          <SessionProvider>
          <ScoutProvider>
            <Header />
            <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
            <Footer />
          </ScoutProvider>
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
