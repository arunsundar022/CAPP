import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';
import type { InjuryFlag } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingHealth'>;

const FLAGS: { value: InjuryFlag; label: string; desc: string }[] = [
  { value: 'back',     label: 'Lower Back', desc: 'Pain, disc issues or sciatica' },
  { value: 'shoulder', label: 'Shoulder',   desc: 'Impingement, rotator cuff' },
  { value: 'wrist',    label: 'Wrist',      desc: 'Tendinitis or limited flexion' },
  { value: 'knee',     label: 'Knee',       desc: 'Anterior knee pain or ligament history' },
];

export default function OnboardingHealthScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const [flags, setFlags] = useState<InjuryFlag[]>(data.injuryFlags);

  const toggle = (val: InjuryFlag) => {
    setFlags((prev) => prev.includes(val) ? prev.filter((f) => f !== val) : [...prev, val]);
  };

  const handleContinue = () => {
    set('injuryFlags', flags);
    navigation.navigate('OnboardingBenchmarks');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={5} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 6 OF 7</Text>
        <Text style={styles.title}>Any injuries to know about?</Text>
        <Text style={styles.sub}>We'll avoid exercises that aggravate these areas and suggest safer alternatives.</Text>

        <View style={styles.list}>
          {FLAGS.map((f) => {
            const active = flags.includes(f.value);
            return (
              <Pressable key={f.value} style={[styles.row, active && styles.rowActive]} onPress={() => toggle(f.value)}>
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, active && styles.rowTitleActive]}>{f.label}</Text>
                  <Text style={styles.rowDesc}>{f.desc}</Text>
                </View>
                <View style={[styles.toggle, active && styles.toggleActive]}>
                  {active && <Ionicons name="checkmark" size={14} color={CappColors.textOnAccent} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.disclaimer}>For exercise customisation only. Always consult a healthcare professional for medical advice.</Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.skipBtn} onPress={handleContinue}>
          <Text style={styles.skipText}>No injuries — skip</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={handleContinue}>
          <Text style={styles.btnText}>Continue</Text>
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
  list: { gap: CappSpacing.sm },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg,
  },
  rowActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.06)' },
  rowBody: { flex: 1 },
  rowTitle: { color: CappColors.textPrimary, fontSize: 15, fontWeight: '600' },
  rowTitleActive: { color: CappColors.accent },
  rowDesc: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  toggle: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  toggleActive: { backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  disclaimer: { color: CappColors.textTertiary, fontSize: 11, marginTop: CappSpacing.xl, lineHeight: 16 },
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
  btnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
});
