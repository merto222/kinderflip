import { Tabs } from 'expo-router/tabs';
import type { ColorValue } from 'react-native';
import { Icon } from '../../components/ui';
import { colors } from '../../theme';

const tabIcon = (name: string) =>
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Icon name={focused ? name : `${name}-outline`} color={String(color ?? '')} size={24} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.bgElevated, borderTopColor: colors.cardBorder },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Bugün', tabBarIcon: tabIcon('sunny') }} />
      <Tabs.Screen name="explore" options={{ title: 'Meditasyon', tabBarIcon: tabIcon('flower') }} />
      <Tabs.Screen name="sleep" options={{ title: 'Uyku', tabBarIcon: tabIcon('moon') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: tabIcon('person') }} />
    </Tabs>
  );
}
