import Ionicons from '@expo/vector-icons/Ionicons';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { AppText, Button } from '@/components';
import { gradients, palette, useTheme } from '@/theme';
import { feedback } from '@/utils/feedback';

/** A full-screen moment: a level-up or a streak milestone. Small saves only get a toast. */
export type Celebration = { kind: 'level'; level: string } | { kind: 'streak'; days: number } | { kind: 'badge'; title: string };

interface GameState {
  /** Device setting: full-screen celebrations on or off (the game layer can be turned down). */
  celebrationsOn: boolean;
  setCelebrationsOn: (on: boolean) => void;
  celebrate: (c: Celebration) => void;
}

const GameContext = createContext<GameState>({ celebrationsOn: true, setCelebrationsOn: () => undefined, celebrate: () => undefined });
const KEY = 'ops.celebrations';

export function GameProvider({ children }: { children: ReactNode }) {
  const { spacing } = useTheme();
  const [celebrationsOn, setOn] = useState(true);
  const [current, setCurrent] = useState<Celebration | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync(KEY)
      .then((v) => setOn(v !== 'off'))
      .catch(() => undefined);
  }, []);

  const setCelebrationsOn = useCallback((on: boolean) => {
    setOn(on);
    SecureStore.setItemAsync(KEY, on ? 'on' : 'off').catch(() => undefined);
  }, []);

  const celebrate = useCallback(
    (c: Celebration) => {
      // Let the screen that saved close first, so the moment lands on the next one.
      if (celebrationsOn)
        setTimeout(() => {
          setCurrent(c);
          feedback.success();
        }, 450);
    },
    [celebrationsOn],
  );

  const value = useMemo(() => ({ celebrationsOn, setCelebrationsOn, celebrate }), [celebrationsOn, setCelebrationsOn, celebrate]);
  const title = !current ? '' : current.kind === 'level' ? current.level : current.kind === 'badge' ? current.title : `${current.days}-day streak`;
  const eyebrow = current?.kind === 'level' ? 'Level up' : current?.kind === 'badge' ? 'Badge earned' : 'Streak milestone';
  const body =
    current?.kind === 'level'
      ? 'Every rep counts. You’re building a stronger mental game.'
      : current?.kind === 'badge'
        ? 'You kept your commitment for a week. That’s what mental toughness looks like.'
        : 'Consistency is how confidence is built. Keep showing up.';

  return (
    <GameContext.Provider value={value}>
      {children}
      <Modal visible={!!current} transparent animationType="fade" onRequestClose={() => setCurrent(null)} accessibilityViewIsModal>
        <View style={[styles.backdrop, { padding: spacing.xl }]}>
          {current ? (
            <Animated.View entering={ZoomIn.springify()} style={[styles.card, { gap: spacing.md, padding: spacing.xl, backgroundImage: gradients.hero }]}>
              <Animated.View entering={FadeIn.delay(150)}>
                <Ionicons name={current.kind === 'level' ? 'trophy' : current.kind === 'badge' ? 'ribbon' : 'flame'} size={72} color={palette.orange} />
              </Animated.View>
              <AppText variant="label" style={{ color: palette.orange }}>
                {eyebrow}
              </AppText>
              <AppText variant="display" center style={{ color: palette.white }} accessibilityLiveRegion="assertive">
                {title}
              </AppText>
              <AppText center style={{ color: palette.textOnDarkSecondary }}>
                {body}
              </AppText>
              <View style={{ alignSelf: 'stretch' }}>
                <Button label="Keep going" onPress={() => setCurrent(null)} />
              </View>
            </Animated.View>
          ) : null}
        </View>
      </Modal>
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(1, 22, 39, 0.85)', alignItems: 'center', justifyContent: 'center' },
  card: { alignItems: 'center', borderRadius: 24, borderWidth: 1.5, borderColor: palette.orange, maxWidth: 420, alignSelf: 'stretch' },
});
