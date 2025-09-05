import React from 'react';
import { View, Animated, ScrollView } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';
import AText from 'src/components/AText';
import Button from 'src/components/Button';
import * as Haptics from 'expo-haptics';
import { useRoute } from '@react-navigation/native';
import LuxBreathButton from 'src/components/LuxBreathButton';
import Chip from 'src/components/Chip';

type Phase = 'inhale' | 'hold' | 'exhale' | 'done' | 'idle';

export default function BreathingScreen() {
  const t = useTokens();
  const route = useRoute<any>();
  const [phase, setPhase] = React.useState<Phase>('idle');
  const [remaining, setRemaining] = React.useState<number>(0);
  const [sessionRemaining, setSessionRemaining] = React.useState<number>(60_000);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);
  const tickRef = React.useRef<NodeJS.Timeout | null>(null);
  const sessionRef = React.useRef<number>(sessionRemaining);
  const titleScale = React.useRef(new Animated.Value(1)).current;
  const instrOpacity = React.useRef(new Animated.Value(0)).current;

  // Common breathing patterns (seconds)
  const patterns = React.useMemo(() => (
    [
      { label: '4 • 4 • 4', inh: 4, hold: 4, ex: 4 },      // initial
      { label: '4 • 7 • 8', inh: 4, hold: 7, ex: 8 },
      { label: '5 • 5 • 5', inh: 5, hold: 5, ex: 5 },
      { label: '3 • 3 • 3', inh: 3, hold: 3, ex: 3 },
      { label: '6 • 2 • 6', inh: 6, hold: 2, ex: 6 },
    ]
  ), []);
  const [patternIndex, setPatternIndex] = React.useState(0);
  const durations = React.useMemo(() => {
    const p = patterns[patternIndex];
    return { inhale: p.inh * 1000, hold: p.hold * 1000, exhale: p.ex * 1000 };
  }, [patterns, patternIndex]);
  const sessionOptions = React.useMemo(() => [1, 3, 5], []);
  const [totalMinutes, setTotalMinutes] = React.useState(1);

  // Apply incoming minutes selection from navigation params
  React.useEffect(() => {
    const mins = route.params?.minutes as number | undefined;
    if (typeof mins === 'number' && [1,3,5].includes(mins)) {
      setTotalMinutes(mins);
      setSessionRemaining(mins * 60_000);
    }
  }, [route.params]);

  const start = React.useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    setPhase('inhale');
    setRemaining(durations.inhale);
    setSessionRemaining(totalMinutes * 60_000);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    instrOpacity.setValue(0);
    Animated.timing(instrOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [durations.inhale, totalMinutes]);

  const stop = React.useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    setPhase('idle');
    setRemaining(0);
    setSessionRemaining(totalMinutes * 60_000);
    Animated.timing(instrOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
  }, [totalMinutes]);

  React.useEffect(() => {
    if (route.params?.autostart) {
      start();
    }
  }, [route.params, start]);

  React.useEffect(() => { sessionRef.current = sessionRemaining; }, [sessionRemaining]);

  // Handle phase transitions with a single phase timeout
  React.useEffect(() => {
    if (phase === 'idle' || phase === 'done') return;
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    const current = phase;
    timerRef.current = setTimeout(() => {
      if (current === 'inhale') {
        Haptics.selectionAsync();
        setPhase('hold');
        setRemaining(durations.hold);
      } else if (current === 'hold') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setPhase('exhale');
        setRemaining(durations.exhale);
      } else if (current === 'exhale') {
        // Loop until session time is finished
        if (sessionRef.current > 0) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setPhase('inhale');
          setRemaining(durations.inhale);
        } else {
          setPhase('done');
          setRemaining(0);
        }
      }
    }, remaining || 0) as any;
    return () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; } };
  }, [phase, remaining, durations.hold, durations.exhale, durations.inhale]);

  // Separate session countdown interval (1s)
  React.useEffect(() => {
    if (phase === 'idle' || phase === 'done') return;
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    tickRef.current = setInterval(() => {
      setSessionRemaining((v) => Math.max(0, v - 1000));
    }, 1000) as any;
    return () => { if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; } };
  }, [phase]);

  // Apply new pattern durations mid-session
  React.useEffect(() => {
    // Restart session when pattern changes
    if (phase !== 'idle' && phase !== 'done') {
      stop();
      start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patternIndex]);

  // Restart session if total length changes mid-session
  React.useEffect(() => {
    if (phase !== 'idle' && phase !== 'done') {
      stop();
      start();
    } else {
      setSessionRemaining(totalMinutes * 60_000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalMinutes]);

  React.useEffect(() => {
    if (phase === 'idle') return;
    instrOpacity.setValue(0.6);
    Animated.timing(instrOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, [phase]);

  React.useEffect(() => {
    if (sessionRemaining <= 0 && phase !== 'idle' && phase !== 'done') {
      if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
      if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
      setPhase('done');
      setRemaining(0);
    }
  }, [sessionRemaining, phase]);

  const label = phase === 'inhale' ? 'Inhale'
    : phase === 'hold' ? 'Hold'
    : phase === 'exhale' ? 'Exhale'
    : phase === 'done' ? 'Great job'
    : 'Ready';

  return (
    <View style={{ flex: 1, backgroundColor: t.color.surface, padding: t.spacing.xl }}>
      {/* Top: pattern selector and session length */}
      <View style={{ alignItems: 'center' }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: t.spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {patterns.map((p, idx) => (
              <View key={p.label} style={{ marginRight: t.spacing.sm }}>
                <Chip label={p.label} selected={idx === patternIndex} onPress={() => setPatternIndex(idx)} />
              </View>
            ))}
          </View>
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: t.spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {sessionOptions.map((m) => (
              <View key={m} style={{ marginRight: t.spacing.sm }}>
                <Chip label={`${m} min`} selected={m === totalMinutes} onPress={() => setTotalMinutes(m)} />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Center: bubble + counter */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <LuxBreathButton
          externalScale={titleScale}
          onPress={() => (phase === 'idle' || phase === 'done' ? start() : stop())}
          phase={phase === 'done' ? 'idle' : phase}
        >
          {phase === 'idle' ? (
            <AText variant="sm" color={'#FFFFFF'} style={{ textAlign: 'center', opacity: 0.9 }}>Tap to start</AText>
          ) : (
            <Animated.View style={{ opacity: instrOpacity }}>
              <AText variant="md" color={'#FFFFFF'} style={{ textAlign: 'center' }}>
                {phase === 'inhale' ? 'Breathe in' : phase === 'hold' ? 'Hold' : phase === 'exhale' ? 'Breathe out' : ''}
              </AText>
            </Animated.View>
          )}
        </LuxBreathButton>

        <AText variant="lg" color={t.color.textDim} style={{ marginTop: t.spacing.xxl + 12 }}>
          {`${Math.floor((sessionRemaining/1000)/60)}:${String(Math.floor((sessionRemaining/1000)%60)).padStart(2,'0')}`}
        </AText>
      </View>

      {/* Bottom: start/stop with extra spacing */}
      <View style={{ alignItems: 'center', marginBottom: t.spacing.xxl + 12 }}>
        {phase === 'idle' || phase === 'done' ? (
          <Button title={phase === 'done' ? 'Restart' : 'Start 1-min Session'} onPress={start} />
        ) : (
          <Button title="Stop" onPress={stop} variant="secondary" />
        )}
      </View>
    </View>
  );
}
