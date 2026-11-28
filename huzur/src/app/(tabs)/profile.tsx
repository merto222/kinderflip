import { router } from 'expo-router';
import { Alert, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { GradientCard, Icon, SectionHeader, tap } from '../../components/ui';
import { resetDemoPurchase } from '../../lib/purchases';
import { currentStreak, longestStreak, totalMinutes } from '../../lib/streak';
import { useApp } from '../../state/AppState';
import { colors, radius } from '../../theme';

// TODO before release: replace with your own hosted privacy policy / terms URLs.
const PRIVACY_URL = 'https://example.com/huzur/privacy';
const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

function confirm(title: string, message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Evet', style: 'destructive', onPress: onOk },
  ]);
}

function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

export default function Profile() {
  const { profile, logs, isPremium, restore, purchaseMode, refreshPremium, resetProgress } = useApp();
  const sessions = logs.length;

  const manageSubscription = () => {
    const url =
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
    Linking.openURL(url);
  };

  return (
    <Screen>
      <Text style={styles.title}>{profile.name ? profile.name : 'Profilin'}</Text>
      <Text style={styles.sub}>{isPremium ? 'Huzur Premium üyesi ✨' : 'Ücretsiz plan'}</Text>

      <View style={styles.stats}>
        <Stat value={currentStreak(logs)} label="Günlük seri" icon="flame" />
        <Stat value={totalMinutes(logs)} label="Dakika" icon="time" />
        <Stat value={sessions} label="Seans" icon="leaf" />
      </View>
      <Text style={styles.best}>En uzun seri: {longestStreak(logs)} gün</Text>

      {!isPremium && (
        <GradientCard gradient="gold" style={styles.upsell} onPress={() => router.push('/paywall')} accessibilityLabel="Premium'a geç">
          <Icon name="diamond-outline" size={26} color={colors.accentInk} />
          <View style={{ flex: 1 }}>
            <Text style={styles.upsellTitle}>Premium'a geç</Text>
            <Text style={styles.upsellText}>Tüm içeriğin kilidini aç.</Text>
          </View>
          <Icon name="chevron-forward" color={colors.accentInk} />
        </GradientCard>
      )}

      <SectionHeader title="Hesap" />
      <View style={styles.list}>
        <Row
          icon="refresh"
          label="Satın alımları geri yükle"
          onPress={async () => {
            try {
              const ok = await restore();
              notify(ok ? 'Geri yüklendi' : 'Bulunamadı', ok ? 'Premium üyeliğin aktif.' : 'Bu hesaba ait aktif bir satın alma bulunamadı.');
            } catch {
              notify('Hata', 'Geri yükleme sırasında bir sorun oluştu. Lütfen tekrar dene.');
            }
          }}
        />
        {isPremium && purchaseMode === 'store' ? (
          <Row icon="card-outline" label="Aboneliği yönet" onPress={manageSubscription} />
        ) : null}
        <Row icon="shield-checkmark-outline" label="Gizlilik politikası" onPress={() => Linking.openURL(PRIVACY_URL)} />
        <Row icon="document-text-outline" label="Kullanım koşulları" onPress={() => Linking.openURL(TERMS_URL)} />
        <Row
          icon="trash-outline"
          label="İlerlemeyi sıfırla"
          danger
          onPress={() => confirm('İlerlemeyi sıfırla', 'Tüm seans geçmişin silinecek. Emin misin?', resetProgress)}
        />
      </View>

      {purchaseMode === 'demo' && (
        <>
          <SectionHeader title="Geliştirici (demo modu)" />
          <Text style={styles.demoNote}>
            Uygulama şu an demo satın alma modunda. Gerçek ödeme alınmaz. Mağaza anahtarlarını ekleyince bu bölüm kaybolur.
          </Text>
          <View style={styles.list}>
            <Row
              icon="close-circle-outline"
              label="Demo satın almayı sıfırla"
              onPress={async () => {
                await resetDemoPurchase();
                await refreshPremium();
              }}
            />
          </View>
        </>
      )}

      <Text style={styles.footer}>Huzur v1.0 · Bu uygulama tıbbi tavsiye yerine geçmez.</Text>
    </Screen>
  );
}

function Stat({ value, label, icon }: { value: number; label: string; icon: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={20} color={colors.accent} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ icon, label, onPress, danger }: { icon: string; label: string; onPress: () => void; danger?: boolean }) {
  const color = danger ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: 'rgba(255,255,255,0.04)' }]}
    >
      <Icon name={icon} size={20} color={color} />
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      <Icon name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.textSoft, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 20 },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 16,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  statLabel: { color: colors.textMuted, fontSize: 12 },
  best: { color: colors.textMuted, fontSize: 13, marginTop: 10, textAlign: 'center' },
  upsell: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 20 },
  upsellTitle: { color: colors.accentInk, fontWeight: '800', fontSize: 17 },
  upsellText: { color: colors.accentInk, fontSize: 13, opacity: 0.85 },
  list: { borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 54,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  demoNote: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginBottom: 10 },
  footer: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 28 },
});
