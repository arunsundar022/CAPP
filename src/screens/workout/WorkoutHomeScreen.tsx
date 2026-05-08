import { Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from '../../navigation/types';
import { WORKOUT_TEMPLATES, getExerciseById } from '../../data/workouts';
import { getRichExerciseById } from '../../data/exercises';
import { useProgramProgress } from '../../hooks/useProgramProgress';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<WorkoutStackParamList, 'WorkoutHome'>;

export default function WorkoutHomeScreen({ navigation }: Props) {
  const { program, todayDay, hydrated, completionPercent } = useProgramProgress();

  // Fall back to the default template if no program is assigned yet
  const template = WORKOUT_TEMPLATES[0];

  const exercises = [...template.exercises]
    .sort((a, b) => a.order - b.order)
    .map((row) => {
      const rich = getRichExerciseById(row.exerciseId);
      const basic = getExerciseById(row.exerciseId);
      const name = rich?.name ?? basic?.name ?? row.exerciseId;
      const detail = row.reps != null ? `${row.sets} × ${row.reps} reps` : `${row.sets} × ${row.durationSec ?? 0}s`;
      const primaryMuscles = rich?.musclesPrimary.slice(0, 2).map((m) => m.replace('_', ' ')).join(', ') ?? '';
      return { id: row.exerciseId, name, detail, primaryMuscles };
    });

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator color={CappColors.accent} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const isRestDay = todayDay?.isRest ?? false;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Program header */}
        {program && (
          <View style={styles.programBanner}>
            <View style={styles.programBannerLeft}>
              <Text style={styles.programName}>{program.name}</Text>
              <Text style={styles.programMeta}>
                Week {todayDay ? '—' : '1'} · {completionPercent}% complete
              </Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={styles.progressCircleText}>{completionPercent}%</Text>
            </View>
          </View>
        )}

        {isRestDay ? (
          <View style={styles.restCard}>
            <Ionicons name="moon" size={36} color={CappColors.accent} />
            <Text style={styles.restTitle}>Rest Day</Text>
            <Text style={styles.restSub}>Recovery is part of training. Take it easy today.</Text>
          </View>
        ) : (
          <>
            <Text style={styles.kicker}>TODAY</Text>
            <Text style={styles.title}>{todayDay?.label ?? template.focus}</Text>
            <Text style={styles.meta}>{exercises.length} exercises · Est. 35 min</Text>

            <View style={styles.exerciseList}>
              {exercises.map((ex, idx) => (
                <View key={ex.id} style={[styles.exRow, idx === exercises.length - 1 && styles.exRowLast]}>
                  <View style={styles.exIndex}>
                    <Text style={styles.exIndexText}>{idx + 1}</Text>
                  </View>
                  <View style={styles.exBody}>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.exDetail}>{ex.detail}</Text>
                    {ex.primaryMuscles ? <Text style={styles.exMuscles}>{ex.primaryMuscles}</Text> : null}
                  </View>
                  <Pressable
                    onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: ex.id })}
                    style={styles.infoBtn}
                  >
                    <Ionicons name="information-circle-outline" size={20} color={CappColors.accent} />
                  </Pressable>
                </View>
              ))}
            </View>

            <Pressable
              style={styles.startBtn}
              onPress={() => navigation.navigate('ActiveWorkout', { templateId: template.id })}
            >
              <Ionicons name="play" size={18} color={CappColors.textOnAccent} />
              <Text style={styles.startBtnText}>Start Workout</Text>
            </Pressable>

            <Pressable
              style={styles.libraryBtn}
              onPress={() => navigation.navigate('Library')}
            >
              <Ionicons name="library-outline" size={16} color={CappColors.textSecondary} />
              <Text style={styles.libraryBtnText}>Browse Exercise Library</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  programBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, gap: CappSpacing.md,
  },
  programBannerLeft: { flex: 1 },
  programName: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  programMeta: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  progressCircle: {
    width: 48, height: 48, borderRadius: 24,
    borderWidth: 2, borderColor: CappColors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  progressCircleText: { color: CappColors.accent, fontSize: 11, fontWeight: '700' },
  restCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xxl,
    alignItems: 'center', gap: CappSpacing.md,
  },
  restTitle: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700' },
  restSub: { color: CappColors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700' },
  meta: { color: CappColors.textSecondary, fontSize: 13 },
  exerciseList: {
    backgroundColor: CappColors.surface, borderWidth: 1,
    borderColor: CappColors.border, borderRadius: CappSpacing.cornerLarge,
    paddingHorizontal: CappSpacing.lg,
  },
  exRow: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    paddingVertical: CappSpacing.md,
    borderBottomWidth: 1, borderBottomColor: CappColors.border,
  },
  exRowLast: { borderBottomWidth: 0 },
  exIndex: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  exIndexText: { color: CappColors.textSecondary, fontWeight: '700', fontSize: 12 },
  exBody: { flex: 1 },
  exName: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '500' },
  exDetail: { color: CappColors.textSecondary, fontSize: 12, marginTop: 1 },
  exMuscles: { color: CappColors.textTertiary, fontSize: 11, marginTop: 1, textTransform: 'capitalize' },
  infoBtn: { padding: CappSpacing.xs },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: CappSpacing.sm, backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.lg,
  },
  startBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 16 },
  libraryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: CappSpacing.sm, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.md,
  },
  libraryBtnText: { color: CappColors.textSecondary, fontWeight: '600', fontSize: 14 },
});
