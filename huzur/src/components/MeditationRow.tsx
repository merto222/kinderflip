import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Meditation } from '../data/content';
import { useOpenContent } from '../lib/useOpenContent';
import { useApp } from '../state/AppState';
import { colors, gradients, radius } from '../theme';
import { Icon, LockBadge, tap } from './ui';

export function MeditationRow({ item }: { item: Meditation }) {
  const open = useOpenContent();
  const { isPremium, profile, toggleFavorite } = useApp();
  const fav = profile.favorites.includes(item.id);
  const locked = item.premium && !isPremium;

  // The row and the favorite button are siblings (not nested) so each is its own accessible control.
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${item.minutes} dakika${locked ? ', premium' : ''}`}
        onPress={() => {
          tap();
          open(`/meditation/${item.id}`, item.premium);
        }}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.8 }]}
      >
        <LinearGradient colors={gradients[item.gradient]} style={styles.thumb}>
          <Icon name={item.icon} size={26} color="#fff" />
        </LinearGradient>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {item.minutes} dk · {item.description}
          </Text>
          {locked ? <LockBadge /> : null}
        </View>
      </Pressable>
      <Pressable
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={fav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
        onPress={() => {
          tap();
          toggleFavorite(item.id);
        }}
        style={styles.fav}
      >
        <Icon name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? colors.accent : colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: 10,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  thumb: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: 13 },
  fav: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
