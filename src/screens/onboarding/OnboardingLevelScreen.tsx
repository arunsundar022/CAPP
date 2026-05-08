import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';
import type { FitnessLevel } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingLevel'>;

const LEVELS: { value: FitnessLevel; title: string; desc: string }[] = [
  { value: 'never_trained', title: 'Complete Beginner', desc: "Haven't trained regularly. Can't do a push-up yet." },
  { value: 'beginner',      title: 'Beginner',          desc: 'Some experience. Can do push-ups, no pull-ups yet.' },
  { value: 'intermediate',  title: 'Intermediate',      desc: 'Train 2–3×/week. Can do 5+ pull-ups and dips.' },
  { value: 'advanced',      title: 'Advanced',          desc: '4+ days/week. Muscle-ups, levers, or HSPU in progress.' },
];

export default function OnboardingLevelScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const [level, setLevel] = useState<FitnessLevel | null>(data.fitnessLevel);

  const handleContinue = () => {
    set('fitnessLevel', level!);
    navigation.navigate('OnboardingEquipment');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={2} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 3 OF 7</Text>
        <Text style={styles.title}>Your current level</Text>
        <Text style={styles.sub}>Be honest — we'll build an appropriate programme for you.</Text>

        <View style={styles.list}>
          {LEVELS.map((l) => {
            const active = level === l.value;
            return (
              <Pressable key={l.value} style={[styles.card, active && styles.cardActive]} onPress={() => setLevel(l.value)}>
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, active && styles.cardTitleActive]}>{l.title}</Text>
                  <Text style={styles.cardDesc}>{l.desc}</Text>
                </View>
                {active && <Ionicons name="checkmark-circle" size={20} color={CappColors.accent} />}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={[styles.btn, !level && styles.btnDisabled]} onPress={handleContinue} disabled={!level}>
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
  list: { gap: CappSpacing.sm },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg,
  },
  cardActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.06)' },
  cardBody: { flex: 1 },
  cardTitle: { color: CappColors.textPrimary, fontSize: 15, fontWeight: '600' },
  cardTitleActive: { color: CappColors.accent },
  cardDesc: { color: CappColors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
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
