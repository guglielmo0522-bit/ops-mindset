import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { gradients, maxContentWidth, useTheme } from '@/theme';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Content pinned to the bottom (e.g. main action button). */
  footer?: ReactNode;
  /** Tab screens leave the bottom edge to the tab bar. */
  edges?: ('top' | 'bottom')[];
}

/** Safe-area page with keyboard handling and a readable max width on tablets. */
export function Screen({ children, scroll = true, footer, edges = ['top', 'bottom'] }: ScreenProps) {
  const { colors, spacing } = useTheme();
  const body = <View style={[styles.content, { padding: spacing.xl, gap: spacing.lg }]}>{children}</View>;
  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: colors.background, backgroundImage: gradients.page }]}
      edges={edges}
    >
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled">
            {body}
          </ScrollView>
        ) : (
          body
        )}
        {footer ? <View style={[styles.content, { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.sm }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  content: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' },
});
