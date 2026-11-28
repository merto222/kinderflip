import { createDemoBackend } from './demo';
import { createStoreBackend, hasStoreKey } from './revenuecat';
import type { PurchaseBackend } from './types';

export * from './types';
export { resetDemoPurchase } from './demo';

/** Store backend when a RevenueCat key is configured, demo backend otherwise. */
export function createPurchaseBackend(): PurchaseBackend {
  return hasStoreKey ? createStoreBackend() : createDemoBackend();
}
