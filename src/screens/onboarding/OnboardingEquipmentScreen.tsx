import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '../../navigation/types';
import { useOnboarding } from '../../context/OnboardingContext';
import { ProgressBar } from './OnboardingNameScreen';
import { CappColors, CappSpacing } from '../../theme';
import type { Equipment } from '../../models';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingEquipment'>;

const ITEMS: { value: Equipment; label: string; icon: string }[] = [
  { value: 'none',             label: 'Bodyweight Only',  icon: 'person' },
  { value: 'pull_up_bar',      label: 'Pull-up Bar',      icon: 'barbell' },
  { value: 'parallel_bars',    label: 'Parallel Bars',    icon: 'reorder-two' },
  { value: 'dip_bars',         label: 'Dip Bars',         icon: 'git-branch' },
  { value: 'gymnastic_rings',  label: 'Gymnastic Rings',  icon: 'radio-button-on' },
  { value: 'resistance_bands', label: 'Resistance Bands', icon: 'infinite' },
  { value: 'jump_rope',        label: 'Jump Rope',        icon: 'repeat' },
];

export default function OnboardingEquipmentScreen({ navigation }: Props) {
  const { data, set } = useOnboarding();
  const [selected, setSelected] = useState<Equipment[]>(data.equipment);

  const toggle = (val: Equipment) => {
    if (val === 'none') { setSelected(['none']); return; }
    setSelected((prev) => {
      const without = prev.filter((e) => e !== 'none');
      return without.includes(val) ? without.filter((e) => e !== val) : [...without, val];
    });
  };

  const handleContinue = () => {
    set('equipment', selected.length > 0 ? selected : ['none']);
    navigation.navigate('OnboardingSchedule');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ProgressBar step={3} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP 4 OF 7</Text>
        <Text style={styles.title}>What equipment do you have?</Text>
        <Text style={styles.sub}>Select everything available to you. We'll plan around what you have.</Text>

        <View style={styles.grid}>
          {ITEMS.map((item) => {
            const active = selected.includes(item.value);
            return (
              <Pressable key={item.value} style={[styles.card, active && styles.cardActive]} onPress={() => toggle(item.value)}>
                <Ionicons name={item.icon as any} size={24} color={active ? CappColors.accent : CappColors.textSecondary} />
                <Text style={[styles.cardLabel, active && styles.cardLabelActive]}>{item.label}</Text>
                {active && (
                  <View style={styles.check}>
                    <Ionicons name="checkmark" size={12} color={CappColors.textOnAccent} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.btn, selected.length === 0 && styles.btnDisabled]}
          onPress={handleContinue}
          disabled={selected.length === 0}
        >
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
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.sm, fontSize: 14, lineHeight: 20, marginBottom: CappSpacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm },
  card: {
    width: '47%', backgroundColor: CappColors.surface, borderWidth: 1,
    borderColor: CappColors.border, borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.lg, gap: CappSpacing.sm, position: 'relative',
  },
  cardActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.06)' },
  cardLabel: { color: CappColors.textSecondary, fontSize: 13, fontWeight: '500' },
  cardLabelActive: { color: CappColors.textPrimary },
  check: {
    position: 'absolute', top: 8, right: 8, width: 18, height: 18,
    borderRadius: 9, backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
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
