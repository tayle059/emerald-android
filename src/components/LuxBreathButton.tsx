import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, View, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTokens } from 'src/theme/ThemeProvider';
import * as Haptics from 'expo-haptics';
import { Accelerometer } from 'expo-sensors';

type Props = {
  size?: number;
  onPress?: () => void;
  cycle?: { inhale: number; hold: number; exhale: number };
  haptics?: boolean;
  parallax?: boolean;
  externalScale?: Animated.Value; // optional shared driver for external elements
  children?: React.ReactNode; // centered overlay content
  phase?: 'idle' | 'inhale' | 'hold' | 'exhale'; // external phase control
};

export default function LuxBreathButton({ size = 220, onPress, cycle = { inhale: 4000, hold: 1500, exhale: 4500 }, haptics = true, parallax = true, externalScale, children, phase }: Props) {
  const t = useTokens();
  const scale = useRef(new Animated.Value(0.9)).current;
  const glow = useRef(new Animated.Value(0.4)).current;
  const pX = useRef(new Animated.Value(0)).current;
  const pY = useRef(new Animated.Value(0)).current;
  const gradientMix = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;
    const playCycle = () => {
      if (!mounted) return;
      if (externalScale) externalScale.setValue(0.9);
      // Inhale
      if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Animated.parallel([
        Animated.timing(scale, { toValue: 1.06, duration: cycle.inhale, useNativeDriver: true }),
        ...(externalScale ? [Animated.timing(externalScale, { toValue: 1.06, duration: cycle.inhale, useNativeDriver: true })] : []),
        Animated.timing(glow, { toValue: 1.0, duration: cycle.inhale, useNativeDriver: true }),
        Animated.timing(gradientMix, { toValue: 1, duration: cycle.inhale, useNativeDriver: true }),
      ]).start(() => {
        // Hold
        if (!mounted) return;
        if (haptics) Haptics.selectionAsync();
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.06, duration: cycle.hold, useNativeDriver: true }),
          ...(externalScale ? [Animated.timing(externalScale, { toValue: 1.06, duration: cycle.hold, useNativeDriver: true })] : []),
          Animated.timing(glow, { toValue: 1.0, duration: cycle.hold, useNativeDriver: true }),
          Animated.timing(gradientMix, { toValue: 1, duration: cycle.hold, useNativeDriver: true }),
        ]).start(() => {
          // Exhale
          if (!mounted) return;
          if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Animated.parallel([
            Animated.timing(scale, { toValue: 0.88, duration: cycle.exhale, useNativeDriver: true }),
            ...(externalScale ? [Animated.timing(externalScale, { toValue: 0.88, duration: cycle.exhale, useNativeDriver: true })] : []),
            Animated.timing(glow, { toValue: 0.25, duration: cycle.exhale, useNativeDriver: true }),
            Animated.timing(gradientMix, { toValue: 0, duration: cycle.exhale, useNativeDriver: true }),
          ]).start(() => playCycle());
        });
      });
    };
    if (phase === undefined) {
      playCycle();
    }

    let sub: any;
    if (parallax) {
      Accelerometer.setUpdateInterval(100);
      sub = Accelerometer.addListener(({ x, y }) => {
        // Map small tilts to subtle movement
        pX.setValue(x * 6);
        pY.setValue(-y * 6);
      });
    }
    return () => { mounted = false; scale.stopAnimation(); glow.stopAnimation(); };
  }, [glow, scale, phase]);

  // If external phase is provided, sync animations to it
  useEffect(() => {
    if (phase === undefined) return;
    const targetScale = phase === 'inhale' || phase === 'hold' ? 1.06 : 0.88;
    const targetGlow = phase === 'inhale' || phase === 'hold' ? 1.0 : 0.25;
    const targetMix = phase === 'inhale' || phase === 'hold' ? 1 : 0;
    const duration = phase === 'inhale' ? cycle.inhale : phase === 'exhale' ? cycle.exhale : 120;
    Animated.parallel([
      Animated.timing(scale, { toValue: targetScale, duration, useNativeDriver: true }),
      ...(externalScale ? [Animated.timing(externalScale, { toValue: targetScale, duration, useNativeDriver: true })] : []),
      Animated.timing(glow, { toValue: targetGlow, duration, useNativeDriver: true }),
      Animated.timing(gradientMix, { toValue: targetMix, duration, useNativeDriver: true }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const haloOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.6] });
  // no sweep rotation

  const ringSize = useMemo(() => size + 34, [size]);
  const haloSize = useMemo(() => size + 70, [size]);

  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ alignItems: 'center', justifyContent: 'center' }}>
      {/* Ambient halo */}
      <Animated.View
        style={{
          position: 'absolute',
          width: haloSize,
          height: haloSize,
          borderRadius: haloSize / 2,
          backgroundColor: t.color.primary200,
          opacity: haloOpacity as any,
          transform: [{ scale }, { translateX: pX }, { translateY: pY }],
        }}
      />

      {/* Outer gradient ring */}
      <Animated.View
        style={{
          position: 'absolute',
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale }, { translateX: pX }, { translateY: pY }],
        }}
      >
        <LinearGradient
          colors={[t.color.primary200, t.color.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: ringSize, height: ringSize, borderRadius: ringSize / 2, opacity: 0.6 }}
        />
        {/* Hollow center */}
        <View style={{ position: 'absolute', width: size + 6, height: size + 6, borderRadius: (size + 6) / 2, backgroundColor: 'transparent' }} />
      </Animated.View>

      {/* Inner core */}
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          transform: [{ scale }, { translateX: pX }, { translateY: pY }],
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 10 },
          elevation: 12,
        }}
        >
          <LinearGradient
            colors={[t.color.primary, t.color.primary200]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={{ flex: 1 }}
          />
          {/* Overlay gradient to color-shift across cycle */}
          <Animated.View style={{ ...StyleSheet.absoluteFillObject as any, opacity: gradientMix }}>
            <LinearGradient
              colors={[t.color.accent, t.color.primary200]}
              start={{ x: 0.8, y: 0 }}
              end={{ x: 0.2, y: 1 }}
              style={{ flex: 1 }}
            />
          </Animated.View>
          {/* Gloss highlight */}
          <LinearGradient
            colors={['rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: size * 0.35 }}
          />
          {/* Centered content */}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 }}>
            {children}
          </View>
      </Animated.View>

      {/* Sweep removed per feedback */}

      {/* Sparkles removed per feedback */}
    </Pressable>
  );
}
