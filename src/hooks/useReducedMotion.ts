import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export default function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => mounted && setReduced(enabled));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => setReduced(enabled));
    return () => {
      mounted = false;
      // RN 0.73+: remove
      // @ts-ignore
      sub?.remove?.();
    };
  }, []);
  return reduced;
}

