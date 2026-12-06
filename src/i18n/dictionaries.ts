import type { Locale } from './config';
import en from './locales/en';
import ru from './locales/ru';
import kk from './locales/kk';
import zh from './locales/zh';

export type Dict = typeof en;
export type Key = keyof Dict;

const all: Record<Locale, Partial<Dict>> = { en, ru, kk, zh };

/** English is the fallback for any missing key. */
export function getDict(locale: Locale): Dict {
  return { ...en, ...all[locale] };
}

export function translate(dict: Dict, key: Key, vars?: Record<string, string | number>): string {
  let s: string = dict[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
