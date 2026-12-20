'use client';
import { useT } from '@/i18n/I18nProvider';

export function Footer() {
  const { t } = useT();
  return <footer className="p-6 text-center text-xs text-mist">{t('footer')} · {t('demo_notice')}</footer>;
}
