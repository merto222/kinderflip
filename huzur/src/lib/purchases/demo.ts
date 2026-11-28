import { keys, load, save } from '../storage';
import type { Plan, PurchaseBackend } from './types';

/**
 * Demo backend: lets you try the full purchase flow without a store account.
 * Nothing is charged. Used on web, and on devices when no RevenueCat API key is set.
 */
export function createDemoBackend(): PurchaseBackend {
  const listeners = new Set<(p: boolean) => void>();
  const plans: Plan[] = [
    { id: 'demo_annual', period: 'annual', priceString: '₺599,99', perMonthString: '₺50/ay', trialText: '7 gün ücretsiz' },
    { id: 'demo_monthly', period: 'monthly', priceString: '₺119,99' },
    { id: 'demo_lifetime', period: 'lifetime', priceString: '₺1.499,99' },
  ];
  const emit = (p: boolean) => listeners.forEach((l) => l(p));

  return {
    mode: 'demo',
    async init() {},
    isPremium: () => load(keys.demoPremium, false),
    async getPlans() {
      return plans;
    },
    async purchase() {
      await new Promise((r) => setTimeout(r, 700));
      await save(keys.demoPremium, true);
      emit(true);
      return { ok: true };
    },
    async restore() {
      return load(keys.demoPremium, false);
    },
    onChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

/** Demo-only helper so testers can reset the purchase from the profile screen. */
export async function resetDemoPurchase() {
  await save(keys.demoPremium, false);
}
