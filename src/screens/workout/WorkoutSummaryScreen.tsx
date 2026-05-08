import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from '../../navigation/types';
import { loadWorkoutHistory, type CompletedWorkout } from '../../services/workoutStorage';
import { useSkills } from '../../hooks/useSkills';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<WorkoutStackParamList, 'WorkoutSummary'>;

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export default function WorkoutSummaryScreen({ navigation }: Props) {
  const [session, setSession] = useState<CompletedWorkout | null>(null);
  const { newlyUnlocked, clearNewlyUnlocked } = useSkills();

  useEffect(() => {
    loadWorkoutHistory().then((history) => {
      if (history.length > 0) setSession(history[0]);
    });
    return () => { clearNewlyUnlocked(); };
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>

        {/* Celebration */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.heroSection}>
          <View style={styles.trophyCircle}>
            <Ionicons name="trophy" size={40} color={CappColors.textOnAccent} />
          </View>
          <Text style={styles.heroTitle}>Session Complete!</Text>
          <Text style={styles.heroSub}>Great work. Your training is saved.</Text>
        </Animated.View>

        {/* Stats */}
        {session && (
          <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.statsCard}>
            <Text style={styles.sectionLabel}>SESSION STATS</Text>
            <View style={styles.statsGrid}>
              <StatBlock icon="time-outline" label="Duration" value={formatDuration(session.durationSec)} />
              <StatBlock icon="layers-outline" label="Sets logged" value={String(session.totalSets)} />
              {(session.totalVolumeKg ?? 0) > 0 && (
                <StatBlock icon="barbell-outline" label="Volume" value={`${session.totalVolumeKg?.toFixed(0)}kg`} />
              )}
              <StatBlock icon="calendar-outline" label="Date" value={new Date(session.completedAt).toLocaleDateString()} />
            </View>
          </Animated.View>
        )}

        {/* Exercises */}
        {session && session.exercises.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(500)}>
            <Text style={styles.sectionLabel}>EXERCISES COMPLETED</Text>
            <View style={styles.exList}>
              {session.exercises.map((ex, i) => (
                <View key={i} style={[styles.exRow, i < session.exercises.length - 1 && styles.exRowBorder]}>
                  <View style={styles.checkBadge}>
                    <Ionicons name="checkmark" size={14} color={CappColors.accent} />
                  </View>
                  <Text style={styles.exName}>{ex.name}</Text>
                  <Text style={styles.exSets}>{ex.sets} sets</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Skill unlocks */}
        {newlyUnlocked.length > 0 && (
          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.unlockCard}>
            <Text style={styles.sectionLabel}>SKILLS UNLOCKED 🏆</Text>
            {newlyUnlocked.map((skill) => (
              <View key={skill.id} style={styles.unlockRow}>
                <View style={styles.unlockBadge}>
                  <Ionicons name="star" size={14} color={CappColors.textOnAccent} />
                </View>
                <Text style={styles.unlockName}>{skill.name}</Text>
                <Text style={styles.unlockDomain}>{skill.domain.toUpperCase()}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Next session teaser */}
        <Animated.View entering={FadeInDown.delay(450).duration(500)} style={styles.nextCard}>
          <Ionicons name="arrow-forward-circle" size={22} color={CappColors.accent} />
          <View style={styles.nextText}>
            <Text style={styles.nextTitle}>Keep the streak going</Text>
            <Text style={styles.nextSub}>Your next session is ready when you are.</Text>
          </View>
        </Animated.View>

        <Pressable style={styles.doneBtn} onPress={() => navigation.navigate('WorkoutHome')}>
          <Text style={styles.doneBtnText}>Back to Workouts</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBlock({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={statStyles.block}>
      <Ionicons name={icon as any} size={18} color={CappColors.accent} />
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  block: { width: '47%', alignItems: 'center', gap: 3 },
  value: { color: CappColors.textPrimary, fontSize: 22, fontWeight: '700' },
  label: { color: CappColors.textSecondary, fontSize: 11 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 40, gap: CappSpacing.xl },
  heroSection: { alignItems: 'center', gap: CappSpacing.md, paddingTop: CappSpacing.xl },
  trophyCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700' },
  heroSub: { color: CappColors.textSecondary, fontSize: 14 },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginBottom: CappSpacing.sm },
  statsCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xl,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.lg, justifyContent: 'center', marginTop: CappSpacing.md },
  exList: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, paddingHorizontal: CappSpacing.lg,
  },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md, paddingVertical: CappSpacing.md },
  exRowBorder: { borderBottomWidth: 1, borderBottomColor: CappColors.border },
  checkBadge: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#1A2A08',
    alignItems: 'center', justifyContent: 'center',
  },
  exName: { flex: 1, color: CappColors.textPrimary, fontSize: 14 },
  exSets: { color: CappColors.textSecondary, fontSize: 12 },
  nextCard: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg,
  },
  nextText: { flex: 1 },
  nextTitle: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  nextSub: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  doneBtn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg, alignItems: 'center',
  },
  doneBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
  unlockCard: {
    backgroundColor: 'rgba(198,241,53,0.08)', borderWidth: 1, borderColor: 'rgba(198,241,53,0.3)',
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, gap: CappSpacing.md,
  },
  unlockRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md },
  unlockBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  unlockName: { flex: 1, color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  unlockDomain: { color: CappColors.accentMuted, fontSize: 11, fontWeight: '600' },
});
