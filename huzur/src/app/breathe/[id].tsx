import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { Orb } from '../../components/BreathingOrb';
import { PlayerShell } from '../../components/PlayerShell';
import { Button, Chip, formatClock } from '../../components/ui';
import { findBreath } from '../../data/content';
import { useCountdown } from '../../lib/useCountdown';
import { useApp } from '../../state/AppState';

const phaseLabels = ['Nefes al', 'Tut', 'Nefes ver', 'Tut'];
const durations = [1, 3, 5, 10];

export default function BreathePlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pattern = findBreath(id);
  const { isPremium, logSession } = useApp();
  const [minutes, setMinutes] = useState(3);
  const logged = useRef(false);

  const timer = useCountdown(minutes * 60, () => {
    if (!logged.current) {
      logged.current = true;
      logSession({ kind: 'breath', minutes, refId: id });
    }
  });

  useEffect(() => {
    if (pattern?.premium && !isPremium) router.replace({ pathname: '/paywall', params: { next: `/breathe/${id}` } });
  }, [pattern, isPremium, id]);

  // Which phase are we in, and how long is left of it?
  const { phase, phaseLeft } = useMemo(() => {
    if (!pattern) return { phase: 0, phaseLeft: 0 };
    const cycle = pattern.phases.reduce((a, b) => a + b, 0);
    let t = timer.elapsed % cycle;
    for (let i = 0; i < 4; i++) {
      if (t < pattern.phases[i]) return { phase: i, phaseLeft: pattern.phases[i] - t };
      t -= pattern.phases[i];
    }
    return { phase: 0, phaseLeft: 0 };
  }, [pattern, timer.elapsed]);

  const scale = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    if (!pattern || !timer.running) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const target = phase === 0 ? 1 : phase === 2 ? 0.6 : null;
    if (target === null) return;
    Animated.timing(scale, {
      toValue: target,
      duration: pattern.phases[phase] * 1000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start();
    // Re-run only when the phase changes (not on every tick).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timer.running]);

  if (!pattern) return null;
  const started = timer.elapsed > 0;

  return (
    <PlayerShell
      gradient={pattern.gradient}
      title={pattern.title}
      subtitle={pattern.description}
      onClose={() => {
        if (!logged.current && timer.elapsed >= 60) {
          logged.current = true;
          logSession({ kind: 'breath', minutes: timer.elapsed / 60, refId: id });
        }
      }}
      footer={
        <View style={{ gap: 16 }}>
          {!started && (
            <View style={styles.durations}>
              {durations.map((d) => (
                <Chip key={d} label={`${d} dk`} active={minutes === d} onPress={() => setMinutes(d)} />
              ))}
            </View>
          )}
          {timer.finished ? (
            <Button label="Tamamla" icon="checkmark" onPress={() => router.back()} />
          ) : (
            <Button
              label={timer.running ? 'Duraklat' : started ? 'Devam et' : 'Başla'}
              icon={timer.running ? 'pause' : 'play'}
              onPress={timer.toggle}
            />
          )}
        </View>
      }
    >
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Orb size={260} scale={scale} />
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.center}>
            <Text style={styles.phase} accessibilityLiveRegion="polite">
              {timer.finished ? 'Harika' : timer.running || started ? phaseLabels[phase] : 'Hazır'}
            </Text>
            {timer.running ? <Text style={styles.count}>{Math.ceil(phaseLeft)}</Text> : null}
          </View>
        </View>
      </View>
      <Text style={styles.remaining}>{formatClock(timer.remaining)}</Text>
    </PlayerShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  phase: { color: '#fff', fontSize: 26, fontWeight: '700' },
  count: { color: 'rgba(255,255,255,0.85)', fontSize: 40, fontWeight: '300', marginTop: 4, fontVariant: ['tabular-nums'] },
  remaining: { color: 'rgba(255,255,255,0.8)', fontSize: 16, marginTop: 32, fontVariant: ['tabular-nums'] },
  durations: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
});
