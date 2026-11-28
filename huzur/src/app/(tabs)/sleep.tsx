import { StyleSheet, Text, View } from 'react-native';
import { MeditationRow } from '../../components/MeditationRow';
import { Screen } from '../../components/Screen';
import { GradientCard, Icon, LockBadge, SectionHeader } from '../../components/ui';
import { breathPatterns, meditations, sounds } from '../../data/content';
import { useOpenContent } from '../../lib/useOpenContent';
import { useApp } from '../../state/AppState';
import { colors } from '../../theme';

export default function Sleep() {
  const { isPremium } = useApp();
  const open = useOpenContent();
  const sleepMeds = meditations.filter((m) => m.category === 'sleep');
  const sleepBreath = breathPatterns.find((b) => b.id === '478')!;

  return (
    <Screen>
      <Text style={styles.title}>Uyku</Text>
      <Text style={styles.sub}>Sakinleştirici seslerle derin ve dinlendirici bir uykuya dal.</Text>

      <SectionHeader title="Doğa sesleri" />
      <View style={styles.grid}>
        {sounds.map((s) => (
          <GradientCard
            key={s.id}
            gradient={s.gradient}
            style={styles.tile}
            containerStyle={styles.tileBox}
            onPress={() => open(`/sound/${s.id}`, s.premium)}
            accessibilityLabel={`${s.title}${s.premium && !isPremium ? ', premium' : ''}`}
          >
            <View style={styles.tileTop}>
              <Icon name={s.icon} size={28} color="#fff" />
              {s.premium && !isPremium ? <LockBadge /> : null}
            </View>
            <View>
              <Text style={styles.tileTitle}>{s.title}</Text>
              <Text style={styles.tileSub} numberOfLines={2}>
                {s.subtitle}
              </Text>
            </View>
          </GradientCard>
        ))}
      </View>

      <SectionHeader title="Uyku meditasyonları" />
      {sleepMeds.map((m) => (
        <MeditationRow key={m.id} item={m} />
      ))}

      <GradientCard
        gradient={sleepBreath.gradient}
        style={styles.breath}
        onPress={() => open(`/breathe/${sleepBreath.id}`, sleepBreath.premium)}
        accessibilityLabel={sleepBreath.title}
      >
        <Icon name="pulse" size={26} color="#fff" />
        <View style={{ flex: 1 }}>
          <Text style={styles.tileTitle}>{sleepBreath.title}</Text>
          <Text style={styles.tileSub}>{sleepBreath.description}</Text>
        </View>
        {sleepBreath.premium && !isPremium ? <LockBadge /> : <Icon name="chevron-forward" color="#fff" />}
      </GradientCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.textSoft, marginTop: 4, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tileBox: { width: '48.5%' },
  tile: { height: 150, justifyContent: 'space-between' },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tileTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  tileSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  breath: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
});
