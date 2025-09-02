import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View, Text } from 'react-native';
import { useTokens } from 'src/theme/ThemeProvider';

type ToastItem = { id: number; text: string };

type ToastCtx = {
  show: (text: string) => void;
};

const Ctx = createContext<ToastCtx | null>(null);

export const useToast = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useToast must be used within ToastProvider');
  return c;
};

export const ToastProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const t = useTokens();
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(1);
  const anim = useRef(new Animated.Value(0)).current;

  const show = useCallback((text: string) => {
    const id = idRef.current++;
    setItems((prev) => [...prev, { id, text }]);
    Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(anim, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]).start(() => {
      setItems((prev) => prev.filter((it) => it.id !== id));
    });
  }, [anim]);

  const value = useMemo<ToastCtx>(() => ({ show }), [show]);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
  const opacity = anim;

  return (
    <Ctx.Provider value={value}>
      {children}
      {items.length > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{ position: 'absolute', left: 16, right: 16, bottom: 24, transform: [{ translateY }], opacity }}
        >
          <View style={{ backgroundColor: t.color.primary200, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 }}>
            <Text style={{ color: t.color.surface }}>{items[items.length - 1]?.text}</Text>
          </View>
        </Animated.View>
      )}
    </Ctx.Provider>
  );
};

