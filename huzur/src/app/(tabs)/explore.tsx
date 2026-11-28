import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MeditationRow } from '../../components/MeditationRow';
import { Screen } from '../../components/Screen';
import { Chip } from '../../components/ui';
import { categories, meditations, type Category } from '../../data/content';
import { useApp } from '../../state/AppState';
import { colors } from '../../theme';

export default function Explore() {
  const [cat, setCat] = useState<Category | 'fav'>('all');
  const { profile } = useApp();

  const list =
    cat === 'all'
      ? meditations
      : cat === 'fav'
        ? meditations.filter((m) => profile.favorites.includes(m.id))
        : meditations.filter((m) => m.category === cat);

  return (
    <Screen>
      <Text style={styles.title}>Meditasyonlar</Text>
      <Text style={styles.sub}>Rehberli pratiklerle iç huzurunu keşfet.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 20, marginHorizontal: -20 }}>
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}>
          {categories.map((c) => (
            <Chip key={c.id} label={c.label} active={cat === c.id} onPress={() => setCat(c.id)} />
          ))}
          <Chip label="♥ Favoriler" active={cat === 'fav'} onPress={() => setCat('fav')} />
        </View>
      </ScrollView>

      {list.length === 0 ? (
        <Text style={styles.empty}>
          {cat === 'fav' ? 'Henüz favorin yok. Beğendiğin meditasyonlardaki kalbe dokun.' : 'Bu kategoride içerik yok.'}
        </Text>
      ) : (
        list.map((m) => <MeditationRow key={m.id} item={m} />)
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.textSoft, marginTop: 4 },
  empty: { color: colors.textMuted, fontSize: 15, textAlign: 'center', marginTop: 40, lineHeight: 22 },
});
