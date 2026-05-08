import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';
import type { SessionDuration, SessionsPerWeek } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingSchedule'>;

const DAYS: { value: SessionsPerWeek; label: string }[] = [
  { value: 2, label: '2 days' }, { value: 3, label: '3 days' },
  { value: 4, label: '4 days' }, { value: 5, label: '5+ days' },
];
const DURATIONS: { value: SessionDuration; label: string }[] = [
  { value: 20, label: '20 min' }, { value: 30, label: '30 min' },
  { value: 45, label: '45 min' }, { value: 60, label: '60+ min' },
];

export default function OnboardingScheduleScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const [days, setDays] = useState<SessionsPerWeek | null>(data.sessionsPerWeek);
  const [duration, setDuration] = useState<SessionDuration | null>(data.sessionDuration);
  const canContinue = days !== null && duration !== null;

  const handleContinue = () => {
    set('sessionsPerWeek', days!);
    set('sessionDuration', duration!);
    navigation.navigate('OnboardingHealth');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={4} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 5 OF 7</Text>
        <Text style={styles.title}>Your schedule</Text>
        <Text style={styles.sub}>We'll design a programme that fits your availability.</Text>

        <Text style={styles.label}>Days per week</Text>
        <View style={styles.chips}>
          {DAYS.map((d) => (
            <Pressable key={d.value} style={[styles.chip, days === d.value && styles.chipActive]} onPress={() => setDays(d.value)}>
              <Text style={[styles.chipText, days === d.value && styles.chipTextActive]}>{d.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { marginTop: CappSpacing.xl }]}>Session length</Text>
        <View style={styles.chips}>
          {DURATIONS.map((d) => (
            <Pressable key={d.value} style={[styles.chip, duration === d.value && styles.chipActive]} onPress={() => setDuration(d.value)}>
              <Text style={[styles.chipText, duration === d.value && styles.chipTextActive]}>{d.label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={[styles.btn, !canContinue && styles.btnDisabled]} onPress={handleContinue} disabled={!canContinue}>
          <Text style={styles.btnText}>Continue</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 120 },
  backBtn: { marginBottom: CappSpacing.lg },
  backText: { color: CappColors.textSecondary, fontSize: 14 },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700', marginTop: CappSpacing.xs },
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.sm, fontSize: 14, marginBottom: CappSpacing.xl },
  label: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: CappSpacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm },
  chip: {
    paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.sm + 2,
    borderRadius: 999, borderWidth: 1, borderColor: CappColors.border, backgroundColor: CappColors.surface,
  },
  chipActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.1)' },
  chipText: { color: CappColors.textSecondary, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: CappColors.accent },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: CappSpacing.xl, backgroundColor: CappColors.background,
    borderTopWidth: 1, borderTopColor: CappColors.border,
  },
  btn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg, alignItems: 'center',
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
});
