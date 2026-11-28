import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { ENTITLEMENT_ID, type Plan, type PlanPeriod, type PurchaseBackend } from './types';

const apiKey = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

export const hasStoreKey = !!apiKey;

const unitTr: Record<string, string> = { DAY: 'gün', WEEK: 'hafta', MONTH: 'ay', YEAR: 'yıl' };

function periodOf(p: PurchasesPackage): PlanPeriod | null {
  switch (p.packageType) {
    case 'ANNUAL':
      return 'annual';
    case 'MONTHLY':
      return 'monthly';
    case 'LIFETIME':
      return 'lifetime';
    default:
      return null;
  }
}

const isActive = (info: CustomerInfo) => info.entitlements.active[ENTITLEMENT_ID] !== undefined;

/** Real App Store / Google Play purchases through RevenueCat. */
export function createStoreBackend(): PurchaseBackend {
  let packages: PurchasesPackage[] = [];

  return {
    mode: 'store',
    async init() {
      if (!apiKey) throw new Error('RevenueCat API key missing');
      Purchases.configure({ apiKey });
    },
    async isPremium() {
      return isActive(await Purchases.getCustomerInfo());
    },
    async getPlans() {
      const offerings = await Purchases.getOfferings();
      packages = offerings.current?.availablePackages ?? [];
      const plans: Plan[] = [];
      for (const p of packages) {
        const period = periodOf(p);
        if (!period) continue;
        const intro = p.product.introPrice;
        plans.push({
          id: p.identifier,
          period,
          priceString: p.product.priceString,
          perMonthString:
            period === 'annual' && p.product.pricePerMonthString ? `${p.product.pricePerMonthString}/ay` : undefined,
          trialText:
            intro && intro.price === 0
              ? `${intro.periodNumberOfUnits} ${unitTr[intro.periodUnit] ?? ''} ücretsiz`
              : undefined,
        });
      }
      const order: PlanPeriod[] = ['annual', 'monthly', 'lifetime'];
      return plans.sort((a, b) => order.indexOf(a.period) - order.indexOf(b.period));
    },
    async purchase(planId) {
      const pkg = packages.find((p) => p.identifier === planId);
      if (!pkg) return { ok: false, cancelled: false, message: 'Paket bulunamadı.' };
      try {
        const { customerInfo } = await Purchases.purchasePackage(pkg);
        return isActive(customerInfo) ? { ok: true } : { ok: false, cancelled: false, message: 'Satın alma doğrulanamadı.' };
      } catch (e: any) {
        if (e?.userCancelled) return { ok: false, cancelled: true };
        return { ok: false, cancelled: false, message: e?.message ?? 'Bilinmeyen hata' };
      }
    },
    async restore() {
      return isActive(await Purchases.restorePurchases());
    },
    onChange(cb) {
      const listener = (info: CustomerInfo) => cb(isActive(info));
      Purchases.addCustomerInfoUpdateListener(listener);
      return () => {
        Purchases.removeCustomerInfoUpdateListener(listener);
      };
    },
  };
}
