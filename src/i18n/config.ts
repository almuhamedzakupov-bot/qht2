export const locales = ['ru', 'kk', 'en', 'zh'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ru';
export const fallbackLocale: Locale = 'en';

export const localeMeta: Record<Locale, { name: string; flag: string }> = {
  kk: { name: 'Қазақша', flag: '🇰🇿' },
  ru: { name: 'Русский', flag: '🇷🇺' },
  en: { name: 'English', flag: '🇬🇧' },
  zh: { name: '中文', flag: '🇨🇳' },
};

export const isLocale = (x: string): x is Locale => (locales as readonly string[]).includes(x);
