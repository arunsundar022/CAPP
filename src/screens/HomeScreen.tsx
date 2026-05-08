import { useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View, ActivityIndicator, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getRichExerciseById } from '../data/exercises';
import { getExerciseById, WORKOUT_TEMPLATES } from '../data/workouts';
import { useHealth } from '../hooks/useHealth';
import { useWorkoutHistory } from '../hooks/useWorkoutHistory';
import { useProfile } from '../hooks/useProfile';
import { useSkills } from '../hooks/useSkills';
import type { MainAppParamList } from '../navigation/types';
import { CappColors, CappSpacing } from '../theme';

type NavProp = NativeStackNavigationProp<MainAppParamList>;

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function calcStreak(history: { completedAt: string }[]): number {
  if (!history.length) return 0;
  const sorted = [...history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  let streak = 0;
  let prev = new Date(); prev.setHours(0, 0, 0, 0);
  for (const s of sorted) {
    const d = new Date(s.completedAt); d.setHours(0, 0, 0, 0);
    if ((prev.getTime() - d.getTime()) / 86400000 <= 1) { streak++; prev = d; }
    else break;
  }
  return streak;
}

function calcWeekSessions(history: { completedAt: string }[]) {
  const ago = new Date(); ago.setDate(ago.getDate() - 7);
  return history.filter(s => new Date(s.completedAt) >= ago).length;
}

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const { healthData, loading: healthLoading } = useHealth();
  const { history, refresh: refreshHistory } = useWorkoutHistory();
  const { profile } = useProfile();
  const { nodes } = useSkills();
  const { top } = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  useFocusEffect(useCallback(() => { refreshHistory(); }, [refreshHistory]));

  const today = WORKOUT_TEMPLATES[0];
  const exercises = today.exercises
    .sort((a, b) => a.order - b.order)
    .map(row => {
      const name = getRichExerciseById(row.exerciseId)?.name ?? getExerciseById(row.exerciseId)?.name ?? row.exerciseId;
      const detail = row.reps != null ? `${row.sets}×${row.reps}` : `${row.sets}×${row.durationSec}s`;
      return { id: row.exerciseId, name, detail };
    });

  if (healthLoading && !healthData) {
    return (
      <View style={[styles.root, { paddingTop: top }]}>
        <View style={styles.centered}>
          <ActivityIndicator color={CappColors.accent} size="large" />
        </View>
      </View>
    );
  }

  const isConnected = healthData?.isConnected ?? false;
  const score = isConnected ? healthData?.readinessScore ?? 0 : 0;
  const streak = calcStreak(history);
  const weekSessions = calcWeekSessions(history);
  const unlockedSkills = nodes.filter(n => n.state === 'unlocked').length;

  const readinessLabel =
    !isConnected ? 'Connect health to see readiness'
    : score > 80 ? 'Great — ready to train hard'
    : score > 60 ? 'Feeling good — steady session'
    : 'Recovery day recommended';

  return (
    <View style={[styles.root, { paddingTop: top }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 16 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ─────────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.username}>{profile.name}</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>{profile.name.charAt(0).toUpperCase()}</Text>
            </View>
          </Pressable>
        </Animated.View>

        {/* ── Readiness hero ──────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(80).duration(500)}>
          <LinearGradient
            colors={['#141F08', '#0E1A05']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.readinessCard}
          >
            <View style={styles.readinessTop}>
              <View style={styles.readinessLeft}>
                <Text style={styles.readinessKicker}>READINESS</Text>
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreNum}>{isConnected ? score : '--'}</Text>
                  {isConnected && <Text style={styles.scoreSuffix}>/ 100</Text>}
                </View>
                <Text style={styles.readinessSub}>{readinessLabel}</Text>
              </View>

              {/* Circular score ring */}
              <View style={styles.ringOuter}>
                <View style={[styles.ringFill, { opacity: isConnected ? 1 : 0.3 }]}>
                  <Text style={styles.ringPct}>{isConnected ? `${score}%` : '--'}</Text>
                </View>
              </View>
            </View>

            {/* Progress bar */}
            <View style={styles.barTrack}>
              <LinearGradient
                colors={[CappColors.accent, '#8FBF25']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[styles.barFill, { width: `${isConnected ? score : 0}%` }]}
              />
            </View>

            {/* Health metric chips */}
            {isConnected && (
              <View style={styles.chips}>
                {[
                  { icon: 'pulse', label: `HRV ${healthData?.hrv}ms` },
                  { icon: 'moon', label: `Sleep ${healthData?.sleepHours}h` },
                  { icon: 'heart', label: `HR ${healthData?.restingHR}` },
                ].map(c => (
                  <View key={c.label} style={styles.chip}>
                    <Ionicons name={c.icon as any} size={10} color={CappColors.accent} />
                    <Text style={styles.chipText}>{c.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </LinearGradient>
        </Animated.View>

        {/* ── Quick stats ─────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(160).duration(500)} style={styles.statsRow}>
          {[
            { icon: 'flame', value: String(streak), label: 'Day streak', accent: streak > 0 },
            { icon: 'calendar-outline', value: `${weekSessions}/${profile.weeklyGoalSessions}`, label: 'This week', accent: false },
            { icon: 'trophy-outline', value: String(unlockedSkills), label: 'Skills', accent: false },
          ].map(s => (
            <View key={s.label} style={styles.statCard}>
              <Ionicons
                name={s.icon as any}
                size={16}
                color={s.accent ? CappColors.accent : CappColors.textSecondary}
              />
              <Text style={[styles.statValue, s.accent && styles.statValueAccent]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── Today's workout ─────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(240).duration(500)} style={styles.workoutCard}>
          <View style={styles.workoutCardTop}>
            <View>
              <Text style={styles.workoutKicker}>TODAY'S WORKOUT</Text>
              <Text style={styles.workoutTitle}>{today.focus}</Text>
            </View>
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={12} color={CappColors.textSecondary} />
              <Text style={styles.durationText}>~35 min</Text>
            </View>
          </View>

          <View style={styles.exerciseList}>
            {exercises.map((ex, i) => (
              <View key={ex.id} style={[styles.exRow, i < exercises.length - 1 && styles.exRowBorder]}>
                <View style={styles.exNum}>
                  <Text style={styles.exNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.exName}>{ex.name}</Text>
                <Text style={styles.exDetail}>{ex.detail}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={styles.startBtn}
            onPress={() => (navigation as any).navigate('Workout', { screen: 'ActiveWorkout', params: { templateId: today.id } })}
          >
            <Ionicons name="play" size={16} color={CappColors.textOnAccent} />
            <Text style={styles.startBtnText}>Start Workout</Text>
          </Pressable>
        </Animated.View>

        {/* ── Recent sessions ─────────────────────────────────────── */}
        {history.length > 0 && (
          <Animated.View entering={FadeInDown.delay(320).duration(500)}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            <View style={styles.sessionList}>
              {history.slice(0, 3).map((item, i) => (
                <View key={item.id} style={[styles.sessionRow, i < Math.min(history.length, 3) - 1 && styles.sessionRowBorder]}>
                  <View style={styles.sessionCheck}>
                    <Ionicons name="checkmark" size={12} color={CappColors.accent} />
                  </View>
                  <View style={styles.sessionInfo}>
                    <Text style={styles.sessionFocus}>{item.focus}</Text>
                    <Text style={styles.sessionMeta}>
                      {Math.floor(item.durationSec / 60)}m · {item.totalSets} sets · {new Date(item.completedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  {(item.totalVolumeKg ?? 0) > 0 && (
                    <Text style={styles.sessionVol}>{item.totalVolumeKg?.toFixed(0)}kg</Text>
                  )}
                </View>
              ))}
            </View>
          </Animated.View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CappColors.background },
  scroll: { flex: 1, backgroundColor: CappColors.background },
  content: { paddingHorizontal: CappSpacing.xl, gap: CappSpacing.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: CappSpacing.sm },
  greeting: { color: CappColors.textSecondary, fontSize: 14 },
  username: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700', marginTop: 2 },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { color: CappColors.textOnAccent, fontWeight: '800', fontSize: 18 },

  // Readiness card
  readinessCard: { borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xl, gap: CappSpacing.md },
  readinessTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  readinessLeft: { flex: 1, gap: 4 },
  readinessKicker: { color: CappColors.accentMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1.4 },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  scoreNum: { color: CappColors.accent, fontSize: 52, fontWeight: '800', lineHeight: 56 },
  scoreSuffix: { color: CappColors.accentMuted, fontSize: 16, fontWeight: '500', marginBottom: 8 },
  readinessSub: { color: CappColors.accentMuted, fontSize: 12 },
  ringOuter: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 2, borderColor: 'rgba(198,241,53,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  ringFill: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: 'rgba(198,241,53,0.12)',
    borderWidth: 2, borderColor: CappColors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  ringPct: { color: CappColors.accent, fontSize: 13, fontWeight: '700' },
  barTrack: { height: 3, borderRadius: 2, backgroundColor: 'rgba(198,241,53,0.15)', overflow: 'hidden' },
  barFill: { height: 3, borderRadius: 2 },
  chips: { flexDirection: 'row', gap: CappSpacing.sm },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: CappSpacing.sm + 2, paddingVertical: CappSpacing.xs + 1,
    borderRadius: 999, backgroundColor: 'rgba(198,241,53,0.1)',
  },
  chipText: { color: CappColors.accent, fontSize: 10, fontWeight: '500' },

  // Stats row
  statsRow: { flexDirection: 'row', gap: CappSpacing.sm },
  statCard: {
    flex: 1, backgroundColor: CappColors.surface, borderWidth: 1,
    borderColor: CappColors.border, borderRadius: CappSpacing.cornerMedium,
    padding: CappSpacing.md, gap: 3, alignItems: 'flex-start',
  },
  statValue: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700' },
  statValueAccent: { color: CappColors.accent },
  statLabel: { color: CappColors.textSecondary, fontSize: 10 },

  // Workout card
  workoutCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, overflow: 'hidden',
  },
  workoutCardTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: CappSpacing.lg, paddingBottom: CappSpacing.md,
  },
  workoutKicker: { color: CappColors.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  workoutTitle: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 2 },
  durationBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: CappSpacing.sm, paddingVertical: 4,
    backgroundColor: CappColors.background, borderRadius: 8,
  },
  durationText: { color: CappColors.textSecondary, fontSize: 11 },
  exerciseList: { borderTopWidth: 1, borderTopColor: CappColors.border },
  exRow: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.md,
  },
  exRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: CappColors.border },
  exNum: {
    width: 22, height: 22, borderRadius: 6,
    backgroundColor: CappColors.background, borderWidth: 1, borderColor: CappColors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  exNumText: { color: CappColors.textTertiary, fontSize: 11, fontWeight: '700' },
  exName: { flex: 1, color: CappColors.textPrimary, fontSize: 14 },
  exDetail: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '500' },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: CappSpacing.sm,
    backgroundColor: CappColors.accent, margin: CappSpacing.lg,
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.md + 2,
  },
  startBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },

  // Recent sessions
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2, marginBottom: CappSpacing.sm },
  sessionList: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, paddingHorizontal: CappSpacing.lg,
  },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md, paddingVertical: CappSpacing.md },
  sessionRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: CappColors.border },
  sessionCheck: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(198,241,53,0.12)', alignItems: 'center', justifyContent: 'center',
  },
  sessionInfo: { flex: 1 },
  sessionFocus: { color: CappColors.textPrimary, fontSize: 13, fontWeight: '600' },
  sessionMeta: { color: CappColors.textSecondary, fontSize: 11, marginTop: 1 },
  sessionVol: { color: CappColors.accent, fontSize: 12, fontWeight: '600' },
});
