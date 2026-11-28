import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPurchaseBackend, type Plan, type PurchaseBackend, type PurchaseResult } from '../lib/purchases';
import { keys, load, save } from '../lib/storage';
import { dayKey, type SessionLog } from '../lib/streak';

export type Goal = 'stress' | 'sleep' | 'focus' | 'spirit' | 'happiness';

export type Profile = {
  onboarded: boolean;
  name: string;
  goals: Goal[];
  favorites: string[];
};

const defaultProfile: Profile = { onboarded: false, name: '', goals: [], favorites: [] };

type AppState = {
  ready: boolean;
  profile: Profile;
  updateProfile: (p: Partial<Profile>) => void;
  toggleFavorite: (id: string) => void;
  logs: SessionLog[];
  logSession: (log: Omit<SessionLog, 'date'>) => void;
  resetProgress: () => void;
  // Premium / in-app purchase
  isPremium: boolean;
  purchaseMode: PurchaseBackend['mode'];
  plans: Plan[];
  plansLoading: boolean;
  loadPlans: () => Promise<void>;
  purchase: (planId: string) => Promise<PurchaseResult>;
  restore: () => Promise<boolean>;
  refreshPremium: () => Promise<void>;
};

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const backendRef = useRef<PurchaseBackend | null>(null);
  if (!backendRef.current) backendRef.current = createPurchaseBackend();
  const backend = backendRef.current;

  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [isPremium, setPremium] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);

  useEffect(() => {
    let unsub = () => {};
    (async () => {
      const [p, l] = await Promise.all([load(keys.profile, defaultProfile), load<SessionLog[]>(keys.progress, [])]);
      setProfile({ ...defaultProfile, ...p });
      setLogs(l);
      try {
        await backend.init();
        setPremium(await backend.isPremium());
        unsub = backend.onChange(setPremium);
      } catch (e) {
        console.warn('Purchases init failed', e);
      }
      setReady(true);
    })();
    return () => unsub();
  }, [backend]);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      save(keys.profile, next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setProfile((prev) => {
      const favorites = prev.favorites.includes(id) ? prev.favorites.filter((f) => f !== id) : [...prev.favorites, id];
      const next = { ...prev, favorites };
      save(keys.profile, next);
      return next;
    });
  }, []);

  const logSession = useCallback((log: Omit<SessionLog, 'date'>) => {
    if (log.minutes <= 0) return;
    setLogs((prev) => {
      const next = [...prev, { ...log, minutes: Math.round(log.minutes * 10) / 10, date: dayKey() }];
      save(keys.progress, next);
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setLogs([]);
    save(keys.progress, []);
  }, []);

  const loadPlans = useCallback(async () => {
    setPlansLoading(true);
    try {
      setPlans(await backend.getPlans());
    } catch (e) {
      console.warn('Could not load plans', e);
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  }, [backend]);

  const purchase = useCallback(
    async (planId: string) => {
      const res = await backend.purchase(planId);
      if (res.ok) setPremium(true);
      return res;
    },
    [backend],
  );

  const restore = useCallback(async () => {
    const ok = await backend.restore();
    setPremium(ok);
    return ok;
  }, [backend]);

  const refreshPremium = useCallback(async () => {
    try {
      setPremium(await backend.isPremium());
    } catch {}
  }, [backend]);

  const value = useMemo<AppState>(
    () => ({
      ready,
      profile,
      updateProfile,
      toggleFavorite,
      logs,
      logSession,
      resetProgress,
      isPremium,
      purchaseMode: backend.mode,
      plans,
      plansLoading,
      loadPlans,
      purchase,
      restore,
      refreshPremium,
    }),
    [ready, profile, updateProfile, toggleFavorite, logs, logSession, resetProgress, isPremium, backend.mode, plans, plansLoading, loadPlans, purchase, restore, refreshPremium],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
