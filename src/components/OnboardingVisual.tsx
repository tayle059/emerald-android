import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeMode, useTokens } from 'src/theme/ThemeProvider';

type Props = {
  variant: 'sleep' | 'streak';
};

export default function OnboardingVisual({ variant }: Props) {
  const { mode } = useThemeMode();
  const t = useTokens();
  const isLight = mode === 'light';
  const colors = isLight
    ? ['#AEEFE4', '#3CB8A9']
    : ['#1b3358', '#24336C'];

  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let mounted = true;
    const loop = () => {
      if (!mounted) return;
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]).start(() => loop());
    };
    loop();
    return () => { mounted = false; bob.stopAnimation(); };
  }, [bob]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  if (variant === 'sleep') {
    return (
      <Animated.View style={{ transform: [{ translateY }] }}>
        <LinearGradient colors={colors} style={{ width: 240, height: 160, borderRadius: 16 }} />
        {/* Moon */}
        <View style={{ position: 'absolute', right: 18, top: -6, width: 56, height: 56, borderRadius: 28, backgroundColor: isLight ? '#FDFDFD' : t.color.card, opacity: 0.9 }} />
      </Animated.View>
    );
  }

  // streak
  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <LinearGradient colors={colors} style={{ width: 36, height: 80, borderRadius: 8, marginRight: 10 }} />
        <LinearGradient colors={colors} style={{ width: 36, height: 110, borderRadius: 8, marginRight: 10 }} />
        <LinearGradient colors={colors} style={{ width: 36, height: 140, borderRadius: 8 }} />
      </View>
    </Animated.View>
  );
}

