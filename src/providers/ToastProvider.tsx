import Ionicons from '@expo/vector-icons/Ionicons';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components';
import { palette, shadows, useTheme } from '@/theme';
import { feedback } from '@/utils/feedback';

interface Toast {
  title: string;
  detail?: string;
}

const ToastContext = createContext<(toast: Toast) => void>(() => undefined);

/** Short confirmations after saving ("Goal saved · 3-day streak"), so training feels like progress. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { spacing, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (t: Toast) => {
      setToast(t);
      feedback.impact();
      AccessibilityInfo.announceForAccessibility([t.title, t.detail].filter(Boolean).join('. '));
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => setToast(null));
      }, 2200);
    },
    [opacity],
  );
  useEffect(() => () => (timer.current ? clearTimeout(timer.current) : undefined), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toast,
            { top: insets.top + spacing.sm, opacity, gap: spacing.sm, padding: spacing.md, borderRadius: radii.pill, boxShadow: shadows.card },
          ]}
        >
          <Ionicons name="checkmark-circle" size={22} color={palette.navy} />
          <AppText variant="bodyStrong" style={{ color: palette.navy }}>
            {toast.title}
            {toast.detail ? <AppText variant="bodySmall" style={{ color: palette.navy }}>{`  ·  ${toast.detail}`}</AppText> : null}
          </AppText>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.orange,
    paddingHorizontal: 18,
    maxWidth: '92%',
  },
});
