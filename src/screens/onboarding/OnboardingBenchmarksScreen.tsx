import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAuth } from '../../context/AuthContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingBenchmarks'>;

function Stepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.stepper}>
      <Pressable style={styles.stepBtn} onPress={() => onChange(Math.max(0, value - 1))}>
        <Ionicons name="remove" size={20} color={CappColors.textPrimary} />
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable style={styles.stepBtn} onPress={() => onChange(value + 1)}>
        <Ionicons name="add" size={20} color={CappColors.textPrimary} />
      </Pressable>
    </View>
  );
}

export default function OnboardingBenchmarksScreen({ navigation }: Props) {
  const { data, set, complete } = useOnboarding();
  const { markOnboardingComplete } = useAuth();
  const [pushUps, setPushUps] = useState(data.pushUpMax);
  const [pullUps, setPullUps] = useState(data.pullUpMax);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    setLoading(true);
    set('pushUpMax', pushUps);
    set('pullUpMax', pullUps);
    // Allow state to flush then run async work
    await new Promise((r) => setTimeout(r, 50));
    await complete();
    await markOnboardingComplete();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={6} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 7 OF 7</Text>
        <Text style={styles.title}>Quick benchmarks</Text>
        <Text style={styles.sub}>Do a max set right now and record your count. Helps us calibrate your starting point precisely.</Text>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Ionicons name="arrow-up-circle" size={24} color={CappColors.accent} />
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Push-ups</Text>
              <Text style={styles.cardDesc}>Max reps without stopping, strict form</Text>
            </View>
          </View>
          <Stepper value={pushUps} onChange={setPushUps} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Ionicons name="barbell" size={24} color={CappColors.accent} />
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Pull-ups</Text>
              <Text style={styles.cardDesc}>Dead hang to chin over bar, full extension</Text>
            </View>
          </View>
          <Stepper value={pullUps} onChange={setPullUps} />
        </View>

        <Text style={styles.note}>You can skip this and update it later from your profile.</Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.skipBtn} onPress={handleFinish} disabled={loading}>
          <Text style={styles.skipText}>Skip for now</Text>
        </Pressable>
        <Pressable style={[styles.btn, loading && styles.btnDisabled]} onPress={handleFinish} disabled={loading}>
          {loading
            ? <ActivityIndicator color={CappColors.textOnAccent} />
            : <Text style={styles.btnText}>Finish &amp; Build My Plan</Text>
          }
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 160 },
  backBtn: { marginBottom: CappSpacing.lg },
  backText: { color: CappColors.textSecondary, fontSize: 14 },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700', marginTop: CappSpacing.xs },
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.sm, fontSize: 14, lineHeight: 20, marginBottom: CappSpacing.xl },
  card: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, marginBottom: CappSpacing.sm, gap: CappSpacing.md,
  },
  cardTop: { flexDirection: 'row', gap: CappSpacing.md, alignItems: 'flex-start' },
  cardText: { flex: 1 },
  cardTitle: { color: CappColors.textPrimary, fontSize: 15, fontWeight: '600' },
  cardDesc: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  stepper: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    backgroundColor: CappColors.background, borderRadius: CappSpacing.cornerMedium,
    padding: CappSpacing.sm, alignSelf: 'flex-start',
  },
  stepBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  stepValue: { color: CappColors.textPrimary, fontSize: 22, fontWeight: '700', minWidth: 36, textAlign: 'center' },
  note: { color: CappColors.textTertiary, fontSize: 12, marginTop: CappSpacing.lg },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: CappSpacing.xl, gap: CappSpacing.sm,
    backgroundColor: CappColors.background, borderTopWidth: 1, borderTopColor: CappColors.border,
  },
  skipBtn: { alignItems: 'center', paddingVertical: CappSpacing.sm },
  skipText: { color: CappColors.textSecondary, fontSize: 13 },
  btn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg, alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
});
