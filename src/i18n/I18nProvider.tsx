'use client';
import { createContext, useContext, useMemo } from 'react';
import type { Locale } from './config';
import { translate, type Dict, type Key } from './dictionaries';

type Ctx = { lang: Locale; t: (key: Key, vars?: Record<string, string | number>) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ lang, dict, children }: { lang: Locale; dict: Dict; children: React.ReactNode }) {
  const value = useMemo<Ctx>(() => ({ lang, t: (k, v) => translate(dict, k, v) }), [lang, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useT must be used inside I18nProvider');
  return ctx;
}
