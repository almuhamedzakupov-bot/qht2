'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Item = { id: string; goalie: boolean };
type Ctx = {
  compare: string[]; watch: string[];
  toggleCompare: (id: string, goalie: boolean) => void;
  toggleWatch: (id: string) => void;
  clearCompare: () => void;
};
const ScoutContext = createContext<Ctx | null>(null);
const KEY = 'qht.watchlist';

export function ScoutProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [watch, setWatch] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { setWatch(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* storage unavailable */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(watch)); } catch { /* storage unavailable */ }
  }, [watch, loaded]);

  const toggleCompare = useCallback((id: string, goalie: boolean) => {
    setItems((cur) => {
      if (cur.some((x) => x.id === id)) return cur.filter((x) => x.id !== id);
      const same = cur.length && cur[0].goalie !== goalie ? [] : cur; // goalies and skaters have different attributes
      return same.length < 3 ? [...same, { id, goalie }] : same;
    });
  }, []);
  const toggleWatch = useCallback((id: string) => setWatch((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);
  const clearCompare = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({ compare: items.map((x) => x.id), watch, toggleCompare, toggleWatch, clearCompare }), [items, watch, toggleCompare, toggleWatch, clearCompare]);
  return <ScoutContext.Provider value={value}>{children}</ScoutContext.Provider>;
}

export function useScout(): Ctx {
  const ctx = useContext(ScoutContext);
  if (!ctx) throw new Error('useScout must be used inside ScoutProvider');
  return ctx;
}
