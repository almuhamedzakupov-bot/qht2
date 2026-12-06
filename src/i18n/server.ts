import type { Locale } from './config';
import { getDict, translate, type Key } from './dictionaries';

export function getT(locale: Locale) {
  const dict = getDict(locale);
  return { dict, t: (key: Key, vars?: Record<string, string | number>) => translate(dict, key, vars) };
}
