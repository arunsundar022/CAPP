import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from '../../navigation/types';
import { getRichExerciseById, getProgressions, getRegressions } from '../../data/exercises';
import ExerciseAnimation from '../../components/exercise/ExerciseAnimation';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<WorkoutStackParamList, 'ExerciseDetail'>;

const TABS = ['Instructions', 'Muscles', 'Progressions'] as const;
type Tab = typeof TABS[number];

const DIFFICULTY_LABELS = ['', 'Beginner', 'Beginner+', 'Intermediate', 'Advanced', 'Elite'];
const DIFFICULTY_COLORS = ['', '#4ADE80', '#86EFAC', '#FACC15', '#FB923C', '#F87171'];

export default function ExerciseDetailScreen({ route, navigation }: Props) {
  const ex = getRichExerciseById(route.params.exerciseId);
  const [tab, setTab] = useState<Tab>('Instructions');

  if (!ex) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Exercise not found.</Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const progressions = getProgressions(ex.id);
  const regressions = getRegressions(ex.id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Pressable onPress={() => navigation.goBack()} style={styles.backRow}>
          <Ionicons name="arrow-back" size={22} color={CappColors.textPrimary} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        {/* Exercise animation — GIF from ExerciseDB, placeholder if no API key */}
        <ExerciseAnimation exerciseId={route.params.exerciseId} height={220} />

        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <Text style={styles.category}>{ex.category.toUpperCase()}</Text>
            <Text style={styles.title}>{ex.name}</Text>
          </View>
          <View style={[styles.diffBadge, { backgroundColor: DIFFICULTY_COLORS[ex.difficulty] + '22', borderColor: DIFFICULTY_COLORS[ex.difficulty] + '66' }]}>
            <Text style={[styles.diffText, { color: DIFFICULTY_COLORS[ex.difficulty] }]}>
              {DIFFICULTY_LABELS[ex.difficulty]}
            </Text>
          </View>
        </View>

        {/* Muscle chips */}
        <View style={styles.chips}>
          {ex.musclesPrimary.map((m) => (
            <View key={m} style={styles.chip}>
              <Text style={styles.chipText}>{m.replace('_', ' ')}</Text>
            </View>
          ))}
          {ex.musclesSecondary.map((m) => (
            <View key={m} style={[styles.chip, styles.chipSecondary]}>
              <Text style={[styles.chipText, styles.chipTextSecondary]}>{m.replace('_', ' ')}</Text>
            </View>
          ))}
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map((t) => (
            <Pressable key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        {/* Tab content */}
        {tab === 'Instructions' && (
          <View style={styles.section}>
            <View style={styles.card}>
              {ex.instructions.map((step, i) => (
                <View key={i} style={[styles.stepRow, i < ex.instructions.length - 1 && styles.stepRowBorder]}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>

            {ex.commonMistakes && ex.commonMistakes.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>COMMON MISTAKES</Text>
                <View style={styles.card}>
                  {ex.commonMistakes.map((m, i) => (
                    <View key={i} style={[styles.mistakeRow, i < (ex.commonMistakes?.length ?? 0) - 1 && styles.stepRowBorder]}>
                      <Ionicons name="warning" size={14} color="#FB923C" style={{ marginTop: 2 }} />
                      <Text style={styles.mistakeText}>{m}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {tab === 'Muscles' && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PRIMARY</Text>
            <View style={styles.muscleGrid}>
              {ex.musclesPrimary.map((m) => (
                <View key={m} style={styles.muscleCard}>
                  <Ionicons name="fitness" size={18} color={CappColors.accent} />
                  <Text style={styles.muscleName}>{m.replace('_', ' ')}</Text>
                </View>
              ))}
            </View>
            {ex.musclesSecondary.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, { marginTop: CappSpacing.lg }]}>SECONDARY</Text>
                <View style={styles.muscleGrid}>
                  {ex.musclesSecondary.map((m) => (
                    <View key={m} style={[styles.muscleCard, styles.muscleCardSecondary]}>
                      <Ionicons name="fitness" size={18} color={CappColors.textSecondary} />
                      <Text style={[styles.muscleName, { color: CappColors.textSecondary }]}>{m.replace('_', ' ')}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {tab === 'Progressions' && (
          <View style={styles.section}>
            {regressions.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>EASIER — DO THESE FIRST</Text>
                <View style={styles.progList}>
                  {regressions.map((e) => (
                    <Pressable key={e.id} style={styles.progCard} onPress={() => navigation.replace('ExerciseDetail', { exerciseId: e.id })}>
                      <View style={styles.progLeft}>
                        <Text style={styles.progName}>{e.name}</Text>
                        <Text style={styles.progDiff}>{DIFFICULTY_LABELS[e.difficulty]}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={CappColors.textSecondary} />
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            {progressions.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, regressions.length > 0 && { marginTop: CappSpacing.lg }]}>NEXT PROGRESSIONS</Text>
                <View style={styles.progList}>
                  {progressions.map((e) => (
                    <Pressable key={e.id} style={styles.progCard} onPress={() => navigation.replace('ExerciseDetail', { exerciseId: e.id })}>
                      <View style={styles.progLeft}>
                        <Text style={styles.progName}>{e.name}</Text>
                        <Text style={styles.progDiff}>{DIFFICULTY_LABELS[e.difficulty]}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={CappColors.textSecondary} />
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            {regressions.length === 0 && progressions.length === 0 && (
              <Text style={styles.noProgText}>No progressions listed for this exercise.</Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: CappSpacing.md },
  errorText: { color: CappColors.textSecondary, fontSize: 15 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  backBtn: {},
  backText: { color: CappColors.textPrimary, fontSize: 15 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleLeft: { flex: 1, gap: 2 },
  category: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 24, fontWeight: '700' },
  diffBadge: {
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.xs + 2,
    borderRadius: 999, borderWidth: 1, marginTop: 4,
  },
  diffText: { fontSize: 11, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.xs },
  chip: {
    paddingHorizontal: CappSpacing.sm + 2, paddingVertical: 3,
    backgroundColor: 'rgba(198,241,53,0.1)', borderRadius: 999,
  },
  chipSecondary: { backgroundColor: CappColors.surface },
  chipText: { color: CappColors.accent, fontSize: 11, fontWeight: '600' },
  chipTextSecondary: { color: CappColors.textSecondary },
  tabs: { flexDirection: 'row', gap: CappSpacing.sm },
  tabBtn: {
    paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.sm,
    borderRadius: 999, borderWidth: 1, borderColor: CappColors.border,
    backgroundColor: CappColors.surface,
  },
  tabBtnActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.1)' },
  tabText: { color: CappColors.textSecondary, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: CappColors.accent },
  section: { gap: CappSpacing.md },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  card: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, paddingHorizontal: CappSpacing.lg,
  },
  stepRow: { flexDirection: 'row', gap: CappSpacing.md, paddingVertical: CappSpacing.md, alignItems: 'flex-start' },
  stepRowBorder: { borderBottomWidth: 1, borderBottomColor: CappColors.border },
  stepNum: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  stepNumText: { color: CappColors.textOnAccent, fontSize: 11, fontWeight: '800' },
  stepText: { flex: 1, color: CappColors.textPrimary, fontSize: 14, lineHeight: 21 },
  mistakeRow: { flexDirection: 'row', gap: CappSpacing.sm, paddingVertical: CappSpacing.md, alignItems: 'flex-start' },
  mistakeText: { flex: 1, color: CappColors.textSecondary, fontSize: 13, lineHeight: 19 },
  muscleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm },
  muscleCard: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm,
    backgroundColor: 'rgba(198,241,53,0.08)', borderRadius: CappSpacing.cornerSmall,
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.sm,
    borderWidth: 1, borderColor: 'rgba(198,241,53,0.2)',
  },
  muscleCardSecondary: { backgroundColor: CappColors.surface, borderColor: CappColors.border },
  muscleName: { color: CappColors.textPrimary, fontSize: 13, fontWeight: '500', textTransform: 'capitalize' },
  progList: { gap: CappSpacing.sm },
  progCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg,
  },
  progLeft: { flex: 1 },
  progName: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '500' },
  progDiff: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  noProgText: { color: CappColors.textTertiary, fontSize: 13 },
});
