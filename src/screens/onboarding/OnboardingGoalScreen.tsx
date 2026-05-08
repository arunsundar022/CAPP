import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';
import type { FitnessGoal } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingGoal'>;

const GOALS: { value: FitnessGoal; title: string; sub: string; icon: string }[] = [
  { value: 'weight_loss',     title: 'Lose Weight',    sub: 'Burn fat and reduce body weight',         icon: 'flame' },
  { value: 'muscle',          title: 'Build Muscle',   sub: 'Gain size and look more defined',         icon: 'body' },
  { value: 'strength',        title: 'Get Stronger',   sub: 'Build raw, functional strength',           icon: 'barbell' },
  { value: 'skill',           title: 'Learn Skills',   sub: 'Master muscle-ups, levers, handstands',   icon: 'trophy' },
  { value: 'general_fitness', title: 'Stay Fit',       sub: 'General health and consistency',          icon: 'heart' },
];

export default function OnboardingGoalScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const [goal, setGoal] = useState<FitnessGoal | null>(data.fitnessGoal);

  const handleContinue = () => {
    set('fitnessGoal', goal!);
    navigation.navigate('OnboardingLevel');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={1} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 2 OF 7</Text>
        <Text style={styles.title}>What's your main goal?</Text>
        <Text style={styles.sub}>We'll build your programme around this.</Text>

        <View style={styles.list}>
          {GOALS.map((g) => {
            const active = goal === g.value;
            return (
              <Pressable key={g.value} style={[styles.card, active && styles.cardActive]} onPress={() => setGoal(g.value)}>
                <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                  <Ionicons name={g.icon as any} size={22} color={active ? CappColors.textOnAccent : CappColors.textSecondary} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, active && styles.cardTitleActive]}>{g.title}</Text>
                  <Text style={styles.cardSub}>{g.sub}</Text>
                </View>
                {active && <Ionicons name="checkmark-circle" size={20} color={CappColors.accent} />}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={[styles.btn, !goal && styles.btnDisabled]} onPress={handleContinue} disabled={!goal}>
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
  iconBox: {
    width: 44, height: 44, borderRadius: CappSpacing.cornerSmall,
    backgroundColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: CappColors.accent },
  cardBody: { flex: 1 },
  cardTitle: { color: CappColors.textPrimary, fontSize: 15, fontWeight: '600' },
  cardTitleActive: { color: CappColors.accent },
  cardSub: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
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
