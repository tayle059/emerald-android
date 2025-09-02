import React, { useEffect, useRef } from 'react';
import { Animated, ViewProps } from 'react-native';

type Percent = `${number}%`;
type Props = ViewProps & { width?: number | Percent; height?: number; radius?: number };

export default function Skeleton({ width = '100%', height = 16, radius = 8, style, ...rest }: Props) {
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    let mounted = true;
    const loop = () => {
      if (!mounted) return;
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]).start(() => loop());
    };
    loop();
    return () => { mounted = false; opacity.stopAnimation(); };
  }, [opacity]);
  return (
    <Animated.View
      style={[{ width: width as any, height, borderRadius: radius, backgroundColor: 'rgba(255,255,255,0.08)', opacity }, style]}
      {...rest}
    />
  );
}
