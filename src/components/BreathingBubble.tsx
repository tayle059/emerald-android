import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import useReducedMotion from 'src/hooks/useReducedMotion';

type Props = {
  cycle?: { inhale: number; hold: number; exhale: number };
  size?: number;
};

export default function BreathingBubble({ cycle = { inhale: 4000, hold: 7000, exhale: 8000 }, size = 200 }: Props) {
  const reduced = useReducedMotion();
  const t = useTokens();
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (reduced) return; // Keep static
    let mounted = true;
    const animate = () => {
      if (!mounted) return;
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: cycle.inhale, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: cycle.hold, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.85, duration: cycle.exhale, easing: Easing.inOut(Easing.cubic), useNativeDriver: true })
      ]).start(() => animate());
    };
    animate();
    return () => {
      mounted = false;
      scale.stopAnimation();
    };
  }, [cycle.exhale, cycle.hold, cycle.inhale, reduced, scale]);

  return (
    <Animated.View
      accessible
      accessibilityLabel="Breathing bubble animation"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: t.color.primary,
        opacity: 0.9,
        transform: [{ scale }]
      }}
    />
  );
}

