import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BreathingOrb } from '../components/BreathingOrb';
import { PlayerShell } from '../components/PlayerShell';
import { Button, Chip, formatClock } from '../components/ui';
import { sounds, type SoundId } from '../data/content';
import { ringBell, useAmbient } from '../lib/audio';
import { useCountdown } from '../lib/useCountdown';
import { useApp } from '../state/AppState';

const options = [3, 5, 10, 15, 20, 30];

/** Unguided "silent sitting" timer with a bell at the start and end. */
export default function SilentTimer() {
  const { isPremium, logSession } = useApp();
  const [minutes, setMinutes] = useState(10);
  const [bg, setBg] = useState<SoundId | null>(null);
  const logged = useRef(false);

  const timer = useCountdown(minutes * 60, () => {
    ringBell();
    if (!logged.current) {
      logged.current = true;
      logSession({ kind: 'timer', minutes });
    }
  });
  useAmbient(bg, timer.running, 0.4);
  const started = timer.elapsed > 0;
  const freeSounds = sounds.filter((s) => isPremium || !s.premium);

  return (
    <PlayerShell
      gradient="night"
      title="Sessiz Zaman"
      subtitle="Rehbersiz meditasyon zamanlayıcısı"
      onClose={() => {
        if (!logged.current && timer.elapsed >= 60) {
          logged.current = true;
          logSession({ kind: 'timer', minutes: timer.elapsed / 60 });
        }
      }}
      footer={
        <View style={{ gap: 14 }}>
          {!started && (
            <>
              <View style={styles.row}>
                {options.map((m) => (
                  <Chip key={m} label={`${m} dk`} active={minutes === m} onPress={() => setMinutes(m)} />
                ))}
              </View>
              <View style={styles.row}>
                <Chip label="Sessiz" active={bg === null} onPress={() => setBg(null)} />
                {freeSounds.map((s) => (
                  <Chip key={s.id} label={s.title} active={bg === s.id} onPress={() => setBg(s.id)} />
                ))}
              </View>
            </>
          )}
          {timer.finished ? (
            <Button label="Tamamla" icon="checkmark" onPress={() => router.back()} />
          ) : (
            <Button
              label={timer.running ? 'Duraklat' : started ? 'Devam et' : 'Başla'}
              icon={timer.running ? 'pause' : 'play'}
              onPress={() => {
                if (!started) ringBell();
                timer.toggle();
              }}
            />
          )}
        </View>
      }
    >
      <BreathingOrb active={timer.running} size={200} cycleSec={12} />
      <Text style={styles.clock}>{formatClock(timer.remaining)}</Text>
      {timer.finished ? <Text style={styles.done}>Güzel bir oturuştu. 🙏</Text> : null}
    </PlayerShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  clock: { color: '#fff', fontSize: 56, fontWeight: '200', marginTop: 28, fontVariant: ['tabular-nums'] },
  done: { color: 'rgba(255,255,255,0.85)', fontSize: 17, marginTop: 8 },
});
