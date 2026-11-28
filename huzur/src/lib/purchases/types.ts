export type PlanPeriod = 'monthly' | 'annual' | 'lifetime';

export type Plan = {
  id: string;
  period: PlanPeriod;
  priceString: string;
  /** Price per month as text, for comparison on the paywall (optional). */
  perMonthString?: string;
  trialText?: string;
};

export type PurchaseResult = { ok: true } | { ok: false; cancelled: boolean; message?: string };

export interface PurchaseBackend {
  mode: 'store' | 'demo';
  init(): Promise<void>;
  isPremium(): Promise<boolean>;
  getPlans(): Promise<Plan[]>;
  purchase(planId: string): Promise<PurchaseResult>;
  restore(): Promise<boolean>;
  /** Subscribe to entitlement changes; returns an unsubscribe fn. */
  onChange(cb: (premium: boolean) => void): () => void;
}

/** The entitlement identifier you create in the RevenueCat dashboard. */
export const ENTITLEMENT_ID = 'premium';
