import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText } from './AppText';

/** First sentence of a long prompt, with "More" to read the rest (UX review 3: less reading up front). */
export function firstSentence(text: string): { head: string; rest: string } {
  const m = text.match(/^(.+?[.!?])(\s+)(.+)$/s);
  return m ? { head: m[1], rest: m[3] } : { head: text, rest: '' };
}

export function Hint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const { head, rest } = firstSentence(text);
  if (!rest) return <AppText color="textSecondary">{text}</AppText>;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityHint="Shows the full instructions" onPress={() => setOpen(!open)}>
      <AppText color="textSecondary">
        {open ? `${head} ${rest}` : head}
        <AppText variant="bodyStrong" color="link">
          {open ? '  Less' : '  More'}
        </AppText>
      </AppText>
    </Pressable>
  );
}
