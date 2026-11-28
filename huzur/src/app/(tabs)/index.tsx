import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MeditationRow } from '../../components/MeditationRow';
import { Screen } from '../../components/Screen';
import { GradientCard, Icon, LockBadge, SectionHeader, tap } from '../../components/ui';
import { breathPatterns, meditations, quoteOfTheDay, type Meditation } from '../../data/content';
import { currentStreak, lastWeek } from '../../lib/streak';
import { useOpenContent } from '../../lib/useOpenContent';
import { useApp, type Goal } from '../../state/AppState';
import { colors, radius } from '../../theme';

function greeting(h = new Date().getHours()) {
  if (h < 5) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

const goalCategory: Record<Goal, Meditation['category']> = {
  stress: 'calm',
  happiness: 'calm',
  sleep: 'sleep',
  spirit: 'spirit',
  focus: 'focus',
};

export default function Home() {
  const { profile, logs, isPremium } = useApp();
  const open = useOpenContent();
  const streak = currentStreak(logs);
  const week = lastWeek(logs);

  const featured = useMemo(() => {
    const hour = new Date().getHours();
    const preferred = hour >= 21 || hour < 5 ? 'sleep' : profile.goals[0] ? goalCategory[profile.goals[0]] : 'calm';
    const pool = meditations.filter((m) => m.category === preferred && (isPremium || !m.premium));
    const free = meditations.filter((m) => isPremium || !m.premium);
    const list = pool.length ? pool : free;
    const day = new Date().getDate();
    return list[day % list.length];
  }, [profile.goals, isPremium]);

  const recommended = meditations.filter((m) => m.id !== featured.id).slice(0, 4);

  return (
    <Screen>
      <Text style={styles.greet}>
        {greeting()}
        {profile.name ? `, ${profile.name}` : ''}
      </Text>
      <Text style={styles.sub}>Bugün kendine birkaç dakika ayır.</Text>

      <View style={styles.quote}>
        <Icon name="sparkles" size={18} color={colors.accent} />
        <Text style={styles.quoteText}>“{quoteOfTheDay()}”</Text>
      </View>

      <GradientCard
        gradient={featured.gradient}
        style={styles.featured}
        onPress={() => open(`/meditation/${featured.id}`, featured.premium)}
        accessibilityLabel={`Günün meditasyonu: ${featured.title}`}
      >
        <Text style={styles.kicker}>GÜNÜN MEDİTASYONU</Text>
        <Text style={styles.featuredTitle}>{featured.title}</Text>
        <Text style={styles.featuredDesc}>{featured.description}</Text>
        <View style={styles.playRow}>
          <View style={styles.playBtn}>
            <Icon name="play" size={22} color={colors.accentInk} />
          </View>
          <Text style={styles.playText}>{featured.minutes} dakika</Text>
        </View>
      </GradientCard>

      <View style={styles.streakCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.streakTitle}>
            <Icon name="flame" size={18} color={colors.accent} /> {streak} günlük seri
          </Text>
          <Text style={styles.caption}>Bu hafta</Text>
        </View>
        <View style={styles.week}>
          {week.map((d, i) => (
            <View key={i} style={{ alignItems: 'center', gap: 6 }}>
              <View style={[styles.dayDot, d.done && styles.dayDone, d.isToday && styles.dayToday]}>
                {d.done ? <Icon name="checkmark" size={14} color={colors.accentInk} /> : null}
              </View>
              <Text style={styles.dayLabel}>{d.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <SectionHeader title="Hızlı başla" />
      <View style={styles.quickRow}>
        <QuickAction icon="pulse" label="Nefes" onPress={() => open(`/breathe/${breathPatterns[0].id}`, false)} />
        <QuickAction icon="timer-outline" label="Sessiz Zaman" onPress={() => router.push('/timer')} />
        <QuickAction icon="rainy-outline" label="Uyku Sesi" onPress={() => router.push('/(tabs)/sleep')} />
      </View>

      <SectionHeader title="Nefes egzersizleri" />
      <View style={{ gap: 10 }}>
        {breathPatterns.map((b) => (
          <GradientCard
            key={b.id}
            gradient={b.gradient}
            onPress={() => open(`/breathe/${b.id}`, b.premium)}
            accessibilityLabel={b.title}
            style={styles.breath}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.breathTitle}>{b.title}</Text>
              <Text style={styles.breathDesc}>{b.description}</Text>
            </View>
            {b.premium && !isPremium ? <LockBadge /> : <Icon name="chevron-forward" color="#fff" />}
          </GradientCard>
        ))}
      </View>

      <SectionHeader title="Senin için" action="Tümü" onAction={() => router.push('/(tabs)/explore')} />
      {recommended.map((m) => (
        <MeditationRow key={m.id} item={m} />
      ))}

      {!isPremium && (
        <GradientCard gradient="gold" style={styles.upsell} onPress={() => router.push('/paywall')} accessibilityLabel="Premium'u keşfet">
          <Icon name="diamond-outline" size={28} color={colors.accentInk} />
          <View style={{ flex: 1 }}>
            <Text style={styles.upsellTitle}>Huzur Premium</Text>
            <Text style={styles.upsellText}>Tüm meditasyonlar, uyku sesleri ve nefes teknikleri.</Text>
          </View>
          <Icon name="chevron-forward" color={colors.accentInk} />
        </GradientCard>
      )}
    </Screen>
  );
}

function QuickAction({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.quick, pressed && { opacity: 0.8 }]}
    >
      <Icon name={icon} size={26} color={colors.lavender} />
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  greet: { fontSize: 30, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.textSoft, marginTop: 4 },
  quote: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: 'rgba(232,194,122,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(232,194,122,0.25)',
  },
  quoteText: { flex: 1, color: colors.text, fontSize: 15, lineHeight: 22, fontStyle: 'italic' },
  featured: { marginTop: 20, minHeight: 210, justifyContent: 'flex-end', gap: 6 },
  kicker: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  featuredTitle: { color: '#fff', fontSize: 28, fontWeight: '700' },
  featuredDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 15, lineHeight: 21 },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  playBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  playText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  streakCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 14,
  },
  streakTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  caption: { color: colors.textMuted, fontSize: 13 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDone: { backgroundColor: colors.accent },
  dayToday: { borderWidth: 2, borderColor: colors.lavender },
  dayLabel: { color: colors.textMuted, fontSize: 12 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quick: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 18,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  quickLabel: { color: colors.text, fontWeight: '600', fontSize: 13 },
  breath: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  breathTitle: { color: '#fff', fontWeight: '700', fontSize: 16 },
  breathDesc: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 18 },
  upsell: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 20 },
  upsellTitle: { color: colors.accentInk, fontWeight: '800', fontSize: 17 },
  upsellText: { color: colors.accentInk, fontSize: 13, opacity: 0.85, marginTop: 2 },
});
