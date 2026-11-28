import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, tap } from '../components/ui';
import { useApp, type Goal } from '../state/AppState';
import { colors, gradients, radius } from '../theme';

const goals: { id: Goal; label: string; icon: string }[] = [
  { id: 'stress', label: 'Stresi azaltmak', icon: 'leaf-outline' },
  { id: 'sleep', label: 'Daha iyi uyumak', icon: 'moon-outline' },
  { id: 'spirit', label: 'Ruhsal bağ kurmak', icon: 'sparkles-outline' },
  { id: 'focus', label: 'Odaklanmak', icon: 'locate-outline' },
  { id: 'happiness', label: 'Daha mutlu hissetmek', icon: 'sunny-outline' },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { updateProfile } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<Goal[]>([]);

  const finish = () => {
    updateProfile({ onboarded: true, name: name.trim(), goals: selected });
    router.replace('/(tabs)');
    // Show the offer once after onboarding — users can dismiss it and continue for free.
    setTimeout(() => router.push('/paywall'), 350);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={step === 0 ? gradients.dawn : gradients.night} style={StyleSheet.absoluteFill} />
      <View style={[styles.wrap, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotOn]} />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.body}>
            <View style={styles.orb}>
              <Icon name="flower-outline" size={64} color="#fff" />
            </View>
            <Text style={styles.hero}>Huzur'a hoş geldin</Text>
            <Text style={styles.lead}>
              Günde sadece birkaç dakika ile zihnini sakinleştir, daha iyi uyu ve içindeki sessizlikle yeniden bağ kur.
            </Text>
          </View>
        )}

        {step === 1 && (
          <View style={styles.body}>
            <Text style={styles.hero}>Sana nasıl hitap edelim?</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Adın (isteğe bağlı)"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoFocus
              returnKeyType="next"
              onSubmitEditing={() => setStep(2)}
              accessibilityLabel="Adın"
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.body}>
            <Text style={styles.hero}>Seni buraya ne getirdi?</Text>
            <Text style={styles.lead}>Birden fazla seçebilirsin.</Text>
            <View style={{ gap: 10, marginTop: 16, alignSelf: 'stretch' }}>
              {goals.map((g) => {
                const on = selected.includes(g.id);
                return (
                  <Pressable
                    key={g.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    onPress={() => {
                      tap();
                      setSelected((s) => (on ? s.filter((x) => x !== g.id) : [...s, g.id]));
                    }}
                    style={[styles.goal, on && styles.goalOn]}
                  >
                    <Icon name={g.icon} color={on ? colors.accentInk : colors.text} />
                    <Text style={[styles.goalText, on && { color: colors.accentInk }]}>{g.label}</Text>
                    {on ? <Icon name="checkmark-circle" color={colors.accentInk} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ gap: 8 }}>
          <Button
            label={step === 2 ? 'Başlayalım' : 'Devam'}
            onPress={() => (step === 2 ? finish() : setStep(step + 1))}
          />
          {step > 0 ? <Button label="Geri" variant="ghost" onPress={() => setStep(step - 1)} /> : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between', maxWidth: 560, width: '100%', alignSelf: 'center' },
  dots: { flexDirection: 'row', gap: 6, alignSelf: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotOn: { width: 24, backgroundColor: '#fff' },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 },
  orb: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  hero: { fontSize: 30, fontWeight: '700', color: '#fff', textAlign: 'center', letterSpacing: -0.5 },
  lead: { fontSize: 16, lineHeight: 24, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
  input: {
    alignSelf: 'stretch',
    minHeight: 56,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: colors.text,
    fontSize: 18,
    paddingHorizontal: 18,
    marginTop: 12,
  },
  goal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  goalOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  goalText: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
});
