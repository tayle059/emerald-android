import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions, NativeScrollEvent, NativeSyntheticEvent, Pressable, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeMode } from 'src/theme/ThemeProvider';
import BreathingBubble from 'src/components/BreathingBubble';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import * as Haptics from 'expo-haptics';
import OnboardingVisual from 'src/components/OnboardingVisual';
import LuxBreathButton from 'src/components/LuxBreathButton';

type Props = { navigation?: any };

export default function OnboardingScreen({ navigation }: Props) {
  const t = useTokens();
  const { mode } = useThemeMode();
  const gradientColors = mode === 'light'
    ? ['rgba(134,227,206,0.25)', 'rgba(60,184,169,0.55)']
    : ['#0B0F2A', '#24336C'];

  const { width } = Dimensions.get('window');
  const [index, setIndex] = React.useState(0);
  // In-slide preview session state (slide 1)
  const [previewActive, setPreviewActive] = React.useState(false);
  const [previewPhase, setPreviewPhase] = React.useState<'idle'|'inhale'|'hold'|'exhale'|'done'>('idle');
  const [previewTimeLeft, setPreviewTimeLeft] = React.useState(0); // ms remaining of 1-min session
  const [phaseRemaining, setPhaseRemaining] = React.useState(0);
  const phaseDur = { inhale: 4000, hold: 1500, exhale: 4500 } as const;
  const previewTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const titleScale = React.useRef(new Animated.Value(1)).current;
  const instrOpacity = React.useRef(new Animated.Value(0)).current;
  const fade = React.useRef(new Animated.Value(1)).current;
  const ref = React.useRef<ScrollView>(null);

  const slides = [
    { title: 'Take a deep breath', subtitle: 'Center yourself in minutes', visual: (
      <LuxBreathButton
        externalScale={titleScale}
        onPress={() => (previewActive ? stopPreview() : startPreview())}
        phase={previewActive ? (previewPhase === 'done' ? 'idle' : previewPhase) : 'idle'}
      >
        {!previewActive && previewPhase === 'idle' ? (
          <AText variant="sm" color={'#FFFFFF'} style={{ textAlign: 'center', opacity: 0.9 }}>Tap to start</AText>
        ) : (
          <Animated.View style={{ opacity: instrOpacity }}>
            <AText variant="md" color={'#FFFFFF'} style={{ textAlign: 'center' }}>
              {previewPhase === 'inhale' ? 'Breathe in' : previewPhase === 'hold' ? 'Hold' : previewPhase === 'exhale' ? 'Breathe out' : ''}
            </AText>
          </Animated.View>
        )}
      </LuxBreathButton>
    ) },
    { title: 'Sleep better', subtitle: 'Guided sleep stories and sounds', visual: <OnboardingVisual variant="sleep" /> },
    { title: 'Stay consistent', subtitle: 'Goals, reminders, and streaks', visual: <OnboardingVisual variant="streak" /> },
  ] as const;

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / width);
    setIndex(Math.max(0, Math.min(slides.length - 1, idx)));
  };

  const next = () => {
    Haptics.selectionAsync();
    if (index < slides.length - 1) {
      fade.setValue(0.6);
      ref.current?.scrollTo({ x: (index + 1) * width, animated: true });
      setIndex(index + 1);
      Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    } else {
      navigation?.navigate?.('OnboardingGoals');
    }
  };

  const skip = () => {
    Haptics.selectionAsync();
    navigation?.navigate?.('OnboardingGoals');
  };

  function clearPreviewTimer() {
    if (previewTimerRef.current) { clearTimeout(previewTimerRef.current); previewTimerRef.current = null; }
  }

  const startPreview = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearPreviewTimer();
    setPreviewActive(true);
    setPreviewPhase('inhale');
    setPhaseRemaining(phaseDur.inhale);
    setPreviewTimeLeft(60_000);
    instrOpacity.setValue(0);
    Animated.timing(instrOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const stopPreview = () => {
    clearPreviewTimer();
    setPreviewActive(false);
    setPreviewPhase('idle');
    setPhaseRemaining(0);
    setPreviewTimeLeft(0);
    Animated.timing(instrOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
  };

  React.useEffect(() => {
    if (!previewActive || previewPhase === 'done') return;
    // When each phase time elapses, move to next phase; also track total remaining ~1min
    const current = previewPhase;
    const timeout = setTimeout(() => {
      let nextPhase: 'inhale'|'hold'|'exhale'|'done' = 'done';
      if (current === 'inhale') { nextPhase = 'hold'; Haptics.selectionAsync(); setPhaseRemaining(phaseDur.hold); }
      else if (current === 'hold') { nextPhase = 'exhale'; Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPhaseRemaining(phaseDur.exhale); }
      else if (current === 'exhale') { nextPhase = 'inhale'; Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPhaseRemaining(phaseDur.inhale); }
      setPreviewPhase(nextPhase);
      setPreviewTimeLeft((v) => Math.max(0, v - (current === 'inhale' ? phaseDur.inhale : current === 'hold' ? phaseDur.hold : phaseDur.exhale)));
    }, phaseRemaining || 0);
    previewTimerRef.current = timeout as any;
    return () => clearPreviewTimer();
  }, [previewActive, previewPhase, phaseRemaining]);

  React.useEffect(() => {
    if (!previewActive) return;
    if (previewTimeLeft <= 0) {
      clearPreviewTimer();
      setPreviewPhase('done');
      setPreviewActive(false);
    }
  }, [previewActive, previewTimeLeft]);

  React.useEffect(() => {
    if (!previewActive) return;
    // briefly fade instruction on phase change
    instrOpacity.setValue(0.6);
    Animated.timing(instrOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, [previewPhase, previewActive]);

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface }}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        contentContainerStyle={{ alignItems: 'center' }}
      >
        {slides.map((s, i) => (
          <View key={i} style={{ width, padding: t.spacing.xl, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={{ opacity: i === index ? fade : 1 }}>
              <Animated.View style={i === 0 ? { transform: [{ scale: titleScale.interpolate({ inputRange: [0.92, 1.02], outputRange: [0.985, 1.02] }) }] } : undefined}>
                <AText variant="xl" style={{ marginBottom: i === 0 ? (t.spacing.xxl + 16) : t.spacing.sm, textAlign: 'center' }}>{s.title}</AText>
              </Animated.View>
              {i !== 0 && (
                <AText variant="sm" color={t.color.textDim} style={{ marginBottom: t.spacing.xl, textAlign: 'center' }}>{s.subtitle}</AText>
              )}
            </Animated.View>
            {s.visual}
          </View>
        ))}
      </ScrollView>
      <View style={{ padding: t.spacing.xl }}>
        <View style={{ alignItems: 'center', marginBottom: t.spacing.md, flexDirection: 'row', justifyContent: 'center' }}>
          {slides.map((_, i) => (
            <View key={i} style={{ width: 8, height: 8, borderRadius: 4, marginHorizontal: 4, backgroundColor: i === index ? t.color.primary200 : t.color.chip }} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Pressable onPress={skip} accessibilityRole="button" hitSlop={8}>
            <AText variant="sm" color={t.color.textDim}>Skip</AText>
          </Pressable>
          <Pressable onPress={next} accessibilityRole="button" hitSlop={8}>
            <AText variant="md">{index === slides.length - 1 ? 'Get Started' : 'Next'}</AText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
