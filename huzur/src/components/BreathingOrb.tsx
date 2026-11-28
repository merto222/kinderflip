import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

/** A softly glowing orb. When `active`, it gently grows and shrinks on a slow cycle. */
export function BreathingOrb({ active, size = 220, cycleSec = 10 }: { active: boolean; size?: number; cycleSec?: number }) {
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (!active) {
      scale.stopAnimation();
      return;
    }
    const half = (cycleSec * 1000) / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.8, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, cycleSec, scale]);

  return <Orb size={size} scale={scale} />;
}

export function Orb({ size, scale }: { size: number; scale: Animated.Value | Animated.AnimatedInterpolation<number> }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          styles.ring,
          { width: size, height: size, borderRadius: size / 2, transform: [{ scale: Animated.multiply(scale, 1.12) }] },
        ]}
      />
      <Animated.View
        style={[styles.core, { width: size * 0.82, height: size * 0.82, borderRadius: size, transform: [{ scale }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.08)' },
  core: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
});
