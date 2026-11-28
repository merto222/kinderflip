// Web fallback: store purchases only exist on iOS/Android (see revenuecat.native.ts).
import type { PurchaseBackend } from './types';

export const hasStoreKey = false;

export function createStoreBackend(): PurchaseBackend {
  throw new Error('Store purchases are not available on web');
}
