import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAuth } from '../../context/AuthContext';
import { CappColors, CappSpacing } from '../../theme';
import type { AgeRange } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingName'>;

const AGE_RANGES: { value: AgeRange; label: string }[] = [
  { value: 'under_18', label: 'Under 18' },
  { value: '18_25', label: '18–25' },
  { value: '26_35', label: '26–35' },
  { value: '36_45', label: '36–45' },
  { value: '46_plus', label: '46+' },
];

export default function OnboardingNameScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const { signOut } = useAuth();
  const [name, setName] = useState(data.name);
  const [ageRange, setAgeRange] = useState<AgeRange | null>(data.ageRange);

  const canContinue = name.trim().length > 0 && ageRange !== null;

  const handleContinue = () => {
    set('name', name.trim());
    set('ageRange', ageRange!);
    navigation.navigate('OnboardingGoal');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <ProgressBar step={0} />
          <Pressable onPress={signOut} style={styles.closeBtn} hitSlop={12}>
            <Ionicons name="close" size={20} color={CappColors.textSecondary} />
          </Pressable>
        </View>
        <Text style={styles.kicker}>STEP 1 OF 7</Text>
        <Text style={styles.title}>Let's get to know you</Text>
        <Text style={styles.sub}>We'll personalise your programme based on your answers.</Text>

        <Text style={styles.label}>Your name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#444"
          autoCapitalize="words"
        />

        <Text style={[styles.label, { marginTop: CappSpacing.xl }]}>Age range</Text>
        <View style={styles.chips}>
          {AGE_RANGES.map((r) => (
            <Pressable
              key={r.value}
              style={[styles.chip, ageRange === r.value && styles.chipActive]}
              onPress={() => setAgeRange(r.value)}
            >
              <Text style={[styles.chipText, ageRange === r.value && styles.chipTextActive]}>
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.btn, !canContinue && styles.btnDisabled]}
          onPress={handleContinue}
          disabled={!canContinue}
        >
          <Text style={styles.btnText}>Continue</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function ProgressBar({ step }: { step: number }) {
  return (
    <View style={pbStyles.row}>
      {Array.from({ length: 7 }).map((_, i) => (
        <View key={i} style={[pbStyles.dot, i <= step && pbStyles.dotActive]} />
      ))}
    </View>
  );
}

const pbStyles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', gap: CappSpacing.sm, marginBottom: CappSpacing.xl },
  dot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: CappColors.border },
  dotActive: { backgroundColor: CappColors.accent },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 120 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  closeBtn: { paddingBottom: CappSpacing.xl },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700', marginTop: CappSpacing.xs },
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.sm, fontSize: 14, lineHeight: 20, marginBottom: CappSpacing.xl },
  label: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: CappSpacing.sm },
  input: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, padding: CappSpacing.md,
    color: CappColors.textPrimary, fontSize: 16,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm },
  chip: {
    paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.sm,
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
