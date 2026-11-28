import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BreathingOrb } from '../../components/BreathingOrb';
import { PlayerShell } from '../../components/PlayerShell';
import { Button, Chip, Icon, formatClock } from '../../components/ui';
import { findSound } from '../../data/content';
import { useAmbient } from '../../lib/audio';
import { useCountdown } from '../../lib/useCountdown';
import { useApp } from '../../state/AppState';

const sleepTimers = [15, 30, 45, 60, 90];

export default function SoundPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sound = findSound(id);
  const { isPremium, logSession } = useApp();
  const [minutes, setMinutes] = useState(30);
  const [volume, setVolume] = useState(0.7);
  const logged = useRef(false);

  const timer = useCountdown(minutes * 60, () => {
    if (!logged.current) {
      logged.current = true;
      logSession({ kind: 'sound', minutes, refId: id });
    }
  });
  useAmbient(sound?.id ?? null, timer.running, volume);

  useEffect(() => {
    if (sound?.premium && !isPremium) router.replace({ pathname: '/paywall', params: { next: `/sound/${id}` } });
  }, [sound, isPremium, id]);

  if (!sound) return null;
  const started = timer.elapsed > 0;

  return (
    <PlayerShell
      gradient={sound.gradient}
      title={sound.title}
      subtitle={sound.subtitle}
      onClose={() => {
        if (!logged.current && timer.elapsed >= 60) {
          logged.current = true;
          logSession({ kind: 'sound', minutes: timer.elapsed / 60, refId: id });
        }
      }}
      footer={
        <View style={{ gap: 16 }}>
          <Text style={styles.label}>Uyku zamanlayıcısı</Text>
          <View style={styles.row}>
            {sleepTimers.map((m) => (
              <Chip
                key={m}
                label={`${m} dk`}
                active={minutes === m}
                onPress={() => {
                  setMinutes(m);
                  timer.reset();
                }}
              />
            ))}
          </View>
          <View style={styles.volume}>
            <Icon name="volume-low" color="#fff" />
            {[0.3, 0.5, 0.7, 1].map((v) => (
              <Chip key={v} label={`${Math.round(v * 100)}%`} active={volume === v} onPress={() => setVolume(v)} />
            ))}
          </View>
          <Button
            label={timer.finished ? 'Yeniden başlat' : timer.running ? 'Duraklat' : started ? 'Devam et' : 'Çal'}
            icon={timer.running ? 'pause' : 'play'}
            onPress={() => {
              if (timer.finished) {
                logged.current = false;
                timer.reset();
                setTimeout(timer.start, 0);
              } else timer.toggle();
            }}
          />
        </View>
      }
    >
      <BreathingOrb active={timer.running} size={200} cycleSec={12} />
      <Text style={styles.remaining}>
        {timer.finished ? 'İyi uykular 🌙' : `${formatClock(timer.remaining)} sonra kapanır`}
      </Text>
    </PlayerShell>
  );
}

const styles = StyleSheet.create({
  label: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  volume: { flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  remaining: { color: 'rgba(255,255,255,0.85)', fontSize: 16, marginTop: 28, fontVariant: ['tabular-nums'] },
});
