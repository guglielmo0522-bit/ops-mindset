import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { ageBandFor, ageFromBirthDate, type AgeBand } from '@/constants/policy';
import { useTheme } from '@/theme';
import { birthDateFromParts } from '@/utils/validation';

import { AppText } from './AppText';
import { Button } from './Button';
import { TextField } from './TextField';

/**
 * Neutral date-of-birth question (COPPA): no hint about which ages are allowed, no pre-filled values.
 */
export function BirthDateForm({ onSubmit }: { onSubmit: (birthDate: string, band: AgeBand) => void }) {
  const { spacing } = useTheme();
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [year, setYear] = useState('');
  const [error, setError] = useState<string | null>(null);
  const dayRef = useRef<TextInputInstance>(null);
  const yearRef = useRef<TextInputInstance>(null);

  function submit() {
    const birthDate = birthDateFromParts(day, month, year);
    if (!birthDate) {
      setError('Enter a real date of birth.');
      return;
    }
    onSubmit(birthDate, ageBandFor(ageFromBirthDate(birthDate)));
  }

  const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max);

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={styles.short}>
          <TextField
            label="Month"
            placeholder="MM"
            keyboardType="number-pad"
            value={month}
            onChangeText={(v) => {
              setError(null);
              setMonth(digits(v, 2));
              if (v.length === 2) dayRef.current?.focus();
            }}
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
              setError(null);
              setDay(digits(v, 2));
              if (v.length === 2) yearRef.current?.focus();
            }}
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
            onChangeText={(v) => {
              setError(null);
              setYear(digits(v, 4));
            }}
            onSubmitEditing={submit}
            autoComplete="birthdate-year"
          />
        </View>
      </View>
      {error ? (
        <AppText variant="bodySmall" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button label="Continue" onPress={submit} disabled={!month || !day || year.length < 4} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  short: { flex: 1 },
  long: { flex: 1.6 },
});
