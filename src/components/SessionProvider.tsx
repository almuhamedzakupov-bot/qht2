'use client';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { mayEnterData, mayScout, type Role } from '@/lib/roles';

export interface Me { name: string; role: Role; approved: boolean }
interface Ctx { user: Me | null; canScout: boolean; canWrite: boolean }
const SessionContext = createContext<Ctx>({ user: null, canScout: false, canWrite: false });

/** Who is signed in, for showing or hiding menu items and buttons. The server enforces the same rules on every page and action. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [user, setUser] = useState<Me | null>(null);
  useEffect(() => { fetch('/api/session', { cache: 'no-store' }).then((r) => r.json()).then((d) => setUser(d.user)).catch(() => setUser(null)); }, [path]);
  const value = useMemo(() => ({ user, canScout: !!user && mayScout(user.role, user.approved), canWrite: !!user && mayEnterData(user.role, user.approved) }), [user]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
