import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BreathingOrb } from '../../components/BreathingOrb';
import { PlayerShell } from '../../components/PlayerShell';
import { Button, formatClock } from '../../components/ui';
import { findMeditation } from '../../data/content';
import { ringBell, useAmbient } from '../../lib/audio';
import { useCountdown } from '../../lib/useCountdown';
import { useApp } from '../../state/AppState';
import { colors } from '../../theme';

export default function MeditationPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = findMeditation(id);
  const { isPremium, logSession } = useApp();
  const [started, setStarted] = useState(false);
  const logged = useRef(false);

  const total = (item?.minutes ?? 0) * 60;
  const timer = useCountdown(total, () => {
    ringBell();
    if (!logged.current && item) {
      logged.current = true;
      logSession({ kind: 'meditation', minutes: item.minutes, refId: item.id });
    }
  });
  useAmbient(item?.backgroundSound ?? null, timer.running, 0.45);

  // Fade cue text whenever it changes.
  const cue = item ? [...item.cues].reverse().find((c) => timer.progress >= c.at) : undefined;
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }).start();
  }, [cue?.text, fade]);

  // Guard against deep links into premium content.
  useEffect(() => {
    if (item?.premium && !isPremium) router.replace({ pathname: '/paywall', params: { next: `/meditation/${item.id}` } });
  }, [item, isPremium]);

  if (!item) return null;

  const logPartial = () => {
    // Count partial sessions of at least one minute.
    if (!logged.current && timer.elapsed >= 60) {
      logged.current = true;
      logSession({ kind: 'meditation', minutes: timer.elapsed / 60, refId: item.id });
    }
  };

  return (
    <PlayerShell
      gradient={item.gradient}
      title={item.title}
      subtitle={`${item.minutes} dakika rehberli meditasyon`}
      onClose={logPartial}
      footer={
        <View style={{ gap: 16 }}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${timer.progress * 100}%` }]} />
          </View>
          <View style={styles.times}>
            <Text style={styles.time}>{formatClock(timer.elapsed)}</Text>
            <Text style={styles.time}>-{formatClock(timer.remaining)}</Text>
          </View>
          {timer.finished ? (
            <Button label="Tamamla" icon="checkmark" onPress={() => router.back()} />
          ) : (
            <Button
              label={timer.running ? 'Duraklat' : started ? 'Devam et' : 'Başla'}
              icon={timer.running ? 'pause' : 'play'}
              onPress={() => {
                if (!started) {
                  setStarted(true);
                  ringBell();
                }
                timer.toggle();
              }}
            />
          )}
        </View>
      }
    >
      <BreathingOrb active={timer.running} />
      <Animated.View style={{ opacity: fade, marginTop: 36, minHeight: 110, paddingHorizontal: 12 }}>
        <Text style={styles.cue} accessibilityLiveRegion="polite">
          {timer.finished
            ? 'Seans tamamlandı. Kendine ayırdığın bu zaman için teşekkürler. 🙏'
            : started
              ? cue?.text
              : item.description}
        </Text>
      </Animated.View>
    </PlayerShell>
  );
}

const styles = StyleSheet.create({
  cue: { color: '#fff', fontSize: 22, lineHeight: 32, textAlign: 'center', fontWeight: '500' },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  fill: { height: 4, backgroundColor: colors.accent },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  time: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontVariant: ['tabular-nums'] },
});
