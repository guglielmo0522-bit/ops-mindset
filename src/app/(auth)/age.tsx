import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText, Button, Screen, TextField } from '@/components';
import { ageBandFor, ageFromBirthDate } from '@/constants/policy';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme';
import { birthDateFromParts } from '@/utils/validation';

/**
 * Neutral age screen (COPPA): no hint about which ages are allowed, no pre-filled values.
 * Under-13 answers route to the "ask a parent" screen, which cannot go back here.
 */
export default function AgeCheck() {
  const { spacing } = useTheme();
  const { setSignUpIntent } = useAuth();
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [year, setYear] = useState('');
  const [error, setError] = useState<string | null>(null);
  const dayRef = useRef<TextInputInstance>(null);
  const yearRef = useRef<TextInputInstance>(null);

  function next() {
    const birthDate = birthDateFromParts(day, month, year);
    if (!birthDate) {
      setError('Enter a real date of birth.');
      return;
    }
    const band = ageBandFor(ageFromBirthDate(birthDate));
    if (band === 'child') {
      setSignUpIntent(null);
      router.replace('/(auth)/under-13');
      return;
    }
    if (band === 'teen') {
      setSignUpIntent({ birthDate, band, role: 'athlete' });
      router.push('/(auth)/sign-up');
      return;
    }
    setSignUpIntent({ birthDate, band, role: 'athlete' });
    router.push('/(auth)/who');
  }

  const numeric = (set: (v: string) => void, max: number) => (v: string) => {
    setError(null);
    set(v.replace(/\D/g, '').slice(0, max));
  };

  return (
    <Screen footer={<Button label="Continue" onPress={next} disabled={!month || !day || year.length < 4} />}>
      <AppText variant="h1">When were you born?</AppText>
      <AppText color="textSecondary">We use this to set up the right kind of account.</AppText>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={styles.short}>
          <TextField
            label="Month"
            placeholder="MM"
            keyboardType="number-pad"
            value={month}
            onChangeText={(v) => {
              numeric(setMonth, 2)(v);
              if (v.length === 2) dayRef.current?.focus();
            }}
            returnKeyType="next"
            autoComplete="birthdate-month"
          />
        </View>
        <View style={styles.short}>
          <TextField
            ref={dayRef}
            label="Day"
            placeholder="DD"
            keyboardType="number-pad"
            value={day}
            onChangeText={(v) => {
              numeric(setDay, 2)(v);
              if (v.length === 2) yearRef.current?.focus();
            }}
            returnKeyType="next"
            autoComplete="birthdate-day"
          />
        </View>
        <View style={styles.long}>
          <TextField
            ref={yearRef}
            label="Year"
            placeholder="YYYY"
            keyboardType="number-pad"
            value={year}
            onChangeText={numeric(setYear, 4)}
            onSubmitEditing={next}
            autoComplete="birthdate-year"
          />
        </View>
      </View>
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  short: { flex: 1 },
  long: { flex: 1.6 },
});
