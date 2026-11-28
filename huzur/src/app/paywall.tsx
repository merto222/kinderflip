import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, tap } from '../components/ui';
import type { Plan } from '../lib/purchases';
import { useApp } from '../state/AppState';
import { colors, gradients, radius } from '../theme';

const PRIVACY_URL = 'https://example.com/huzur/privacy'; // TODO: replace before release
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

const benefits = [
  { icon: 'flower-outline', text: '10+ rehberli meditasyon ve her ay yenileri' },
  { icon: 'moon-outline', text: 'Tüm uyku sesleri ve uyku meditasyonları' },
  { icon: 'pulse-outline', text: '4-7-8 ve Kalp Uyumu nefes teknikleri' },
  { icon: 'sparkles-outline', text: 'Ruhani pratikler: Şükran, Sevgi, İç Işık' },
  { icon: 'heart-outline', text: 'Reklamsız, sakin bir deneyim' },
];

const periodLabel: Record<Plan['period'], string> = { annual: 'Yıllık', monthly: 'Aylık', lifetime: 'Ömür boyu' };
const periodSuffix: Record<Plan['period'], string> = { annual: '/yıl', monthly: '/ay', lifetime: ' tek seferlik' };

function notify(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else Alert.alert(title, msg);
}

export default function Paywall() {
  const insets = useSafeAreaInsets();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { plans, plansLoading, loadPlans, purchase, restore, isPremium, purchaseMode } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (!selected && plans.length) setSelected((plans.find((p) => p.period === 'annual') ?? plans[0]).id);
  }, [plans, selected]);

  const close = (unlocked: boolean) => {
    if (unlocked && next) router.replace(next as never);
    else if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  // Already premium (e.g. restored elsewhere) — nothing to sell.
  useEffect(() => {
    if (isPremium && !busy) close(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPremium]);

  const plan = plans.find((p) => p.id === selected);

  const onBuy = async () => {
    if (!plan) return;
    setBusy('buy');
    const res = await purchase(plan.id);
    setBusy(null);
    if (res.ok) {
      notify('Hoş geldin! ✨', 'Huzur Premium artık aktif. Keyifli pratikler.');
      close(true);
    } else if (!res.cancelled) {
      notify('Satın alma tamamlanamadı', res.message ?? 'Lütfen daha sonra tekrar dene.');
    }
  };

  const onRestore = async () => {
    setBusy('restore');
    try {
      const ok = await restore();
      notify(ok ? 'Geri yüklendi' : 'Bulunamadı', ok ? 'Premium üyeliğin aktif.' : 'Bu hesaba ait aktif bir satın alma bulunamadı.');
      if (ok) close(true);
    } catch {
      notify('Hata', 'Geri yükleme başarısız oldu. Lütfen tekrar dene.');
    } finally {
      setBusy(null);
    }
  };

  const ctaLabel = plan?.trialText ? `${plan.trialText} başla` : plan?.period === 'lifetime' ? 'Satın al' : 'Abone ol';

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={gradients.night} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kapat"
          hitSlop={12}
          onPress={() => close(false)}
          style={styles.close}
        >
          <Icon name="close" size={22} color={colors.textSoft} />
        </Pressable>

        <LinearGradient colors={gradients.gold} style={styles.badge}>
          <Icon name="diamond" size={34} color={colors.accentInk} />
        </LinearGradient>
        <Text style={styles.title}>Huzur Premium</Text>
        <Text style={styles.sub}>İç huzuruna giden yolun tamamını keşfet.</Text>

        <View style={styles.benefits}>
          {benefits.map((b) => (
            <View key={b.text} style={styles.benefit}>
              <Icon name={b.icon} size={20} color={colors.accent} />
              <Text style={styles.benefitText}>{b.text}</Text>
            </View>
          ))}
        </View>

        {plansLoading && !plans.length ? (
          <ActivityIndicator color={colors.accent} style={{ marginVertical: 30 }} />
        ) : plans.length === 0 ? (
          <View style={{ alignItems: 'center', gap: 10, marginVertical: 20 }}>
            <Text style={styles.sub}>Planlar şu an yüklenemedi. İnternet bağlantını kontrol et.</Text>
            <Button label="Tekrar dene" variant="soft" onPress={loadPlans} />
          </View>
        ) : (
          <View style={{ gap: 10, marginTop: 8 }} accessibilityRole="radiogroup">
            {plans.map((p) => {
              const on = p.id === selected;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${periodLabel[p.period]} ${p.priceString}${p.trialText ? `, ${p.trialText}` : ''}`}
                  onPress={() => {
                    tap();
                    setSelected(p.id);
                  }}
                  style={[styles.plan, on && styles.planOn]}
                >
                  <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.planTitle}>{periodLabel[p.period]}</Text>
                      {p.period === 'annual' ? (
                        <View style={styles.save}>
                          <Text style={styles.saveText}>EN AVANTAJLI</Text>
                        </View>
                      ) : null}
                    </View>
                    {p.trialText || p.perMonthString ? (
                      <Text style={styles.planMeta}>{[p.trialText, p.perMonthString].filter(Boolean).join(' · ')}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.planPrice}>
                    {p.priceString}
                    <Text style={styles.planSuffix}>{periodSuffix[p.period]}</Text>
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Button label={ctaLabel} onPress={onBuy} loading={busy === 'buy'} disabled={!plan || !!busy} style={{ marginTop: 20 }} />

        <Text style={styles.legal}>
          {plan?.period === 'lifetime'
            ? 'Tek seferlik ödeme. Abonelik değildir, tekrar ücret alınmaz.'
            : `${plan?.trialText ? `Deneme süresi bittiğinde ` : ''}abonelik, mevcut dönem bitmeden en az 24 saat önce iptal edilmediği sürece otomatik olarak yenilenir ve ${
                Platform.OS === 'android' ? 'Google Play' : 'Apple ID'
              } hesabından ücret alınır. Aboneliğini istediğin zaman mağaza hesap ayarlarından yönetebilir veya iptal edebilirsin.`}
        </Text>

        <View style={styles.links}>
          <Pressable onPress={onRestore} disabled={!!busy} hitSlop={8} accessibilityRole="button">
            <Text style={styles.link}>{busy === 'restore' ? 'Geri yükleniyor…' : 'Satın alımları geri yükle'}</Text>
          </Pressable>
          <Text style={styles.dot}>·</Text>
          <Pressable onPress={() => Linking.openURL(TERMS_URL)} hitSlop={8} accessibilityRole="link">
            <Text style={styles.link}>Koşullar</Text>
          </Pressable>
          <Text style={styles.dot}>·</Text>
          <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={8} accessibilityRole="link">
            <Text style={styles.link}>Gizlilik</Text>
          </Pressable>
        </View>

        {purchaseMode === 'demo' ? (
          <Text style={styles.demo}>Demo modu: gerçek ödeme alınmaz.</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 22, maxWidth: 560, width: '100%', alignSelf: 'center' },
  close: {
    alignSelf: 'flex-end',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', textAlign: 'center', marginTop: 16, letterSpacing: -0.5 },
  sub: { color: colors.textSoft, fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  benefits: { gap: 14, marginVertical: 24 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  benefitText: { color: colors.text, fontSize: 15, flex: 1 },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    minHeight: 68,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.cardBorder,
  },
  planOn: { borderColor: colors.accent, backgroundColor: 'rgba(232,194,122,0.1)' },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  planTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  planMeta: { color: colors.textSoft, fontSize: 13, marginTop: 2 },
  planPrice: { color: colors.text, fontSize: 16, fontWeight: '700' },
  planSuffix: { color: colors.textMuted, fontSize: 12, fontWeight: '500' },
  save: { backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  saveText: { color: colors.accentInk, fontSize: 10, fontWeight: '800' },
  legal: { color: colors.textMuted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 14 },
  link: { color: colors.textSoft, fontSize: 13, fontWeight: '600', textDecorationLine: 'underline' },
  dot: { color: colors.textMuted },
  demo: { color: colors.lavender, fontSize: 12, textAlign: 'center', marginTop: 12 },
});
