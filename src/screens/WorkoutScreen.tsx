import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkoutSession } from '../hooks/useWorkoutSession';
import { CappColors, CappSpacing } from '../theme';

function formatElapsed(totalSec: number): string {
  const mm = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const ss = (totalSec % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function WorkoutScreen() {
  const workout = useWorkoutSession();

  if (!workout.hydrated) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <Text style={styles.title}>Loading workout...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!workout.template) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <Text style={styles.title}>Workout template missing</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>WORKOUT</Text>
          <Text style={styles.title}>{workout.template.focus}</Text>
          <Text style={styles.meta}>
            {workout.completedCount}/{workout.exerciseStates.length} exercises complete
          </Text>
        </View>

        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>Session timer</Text>
          <Text style={styles.timerValue}>{formatElapsed(workout.elapsedSec)}</Text>
          <Text style={styles.timerSub}>{workout.isRunning ? 'Running' : 'Paused'}</Text>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            style={[styles.btn, styles.btnMain]}
            onPress={workout.isRunning ? workout.pause : workout.start}
          >
            <Text style={styles.btnMainText}>{workout.isRunning ? 'Pause' : 'Start'}</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnSecondary]} onPress={workout.logSet}>
            <Text style={styles.btnSecondaryText}>Log set</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnSecondary]} onPress={workout.next}>
            <Text style={styles.btnSecondaryText}>Next</Text>
          </Pressable>
        </View>

        <Pressable style={[styles.btn, styles.btnGhost]} onPress={workout.reset}>
          <Text style={styles.btnGhostText}>Reset session</Text>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>EXERCISE FLOW</Text>
          <Text style={styles.sectionRight}>{workout.totalLoggedSets} sets logged</Text>
        </View>

        <View style={styles.listCard}>
          {workout.exerciseStates.map((row, idx) => {
            const stateLabel = row.completed ? 'Done' : row.isActive ? 'Active' : 'Upcoming';
            return (
              <View
                key={row.exerciseId}
                style={[
                  styles.row,
                  idx === workout.exerciseStates.length - 1 && styles.rowLast,
                  row.isActive && styles.rowActive,
                ]}
              >
                <View style={[styles.badge, row.completed && styles.badgeDone, row.isActive && styles.badgeActive]}>
                  <Text style={[styles.badgeText, row.isActive && styles.badgeTextActive]}>
                    {row.completed ? '✓' : row.order}
                  </Text>
                </View>
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, row.completed && styles.rowTitleDone]}>{row.name}</Text>
                  <Text style={styles.rowSub}>{row.target}</Text>
                </View>
                <Text style={[styles.stateText, row.isActive && styles.stateTextActive]}>{stateLabel}</Text>
              </View>
            );
          })}
        </View>

        {workout.isComplete ? (
          <View style={styles.doneCard}>
            <Text style={styles.doneTitle}>All exercises complete</Text>
            <Text style={styles.doneSub}>Ready to log this session to your history?</Text>
            <Pressable style={styles.finishBtn} onPress={workout.finish}>
              <Text style={styles.finishBtnText}>Finish & Log Workout</Text>
            </Pressable>
          </View>
        ) : null}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700' },
  meta: { color: CappColors.textSecondary, marginTop: CappSpacing.xs },
  header: { gap: CappSpacing.xs },
  timerCard: {
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.xl,
    alignItems: 'center',
  },
  timerLabel: { color: CappColors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  timerValue: { color: CappColors.textPrimary, fontSize: 48, fontWeight: '800', marginTop: CappSpacing.sm },
  timerSub: { color: CappColors.accent, marginTop: CappSpacing.xs, fontWeight: '600' },
  controlsRow: { flexDirection: 'row', gap: CappSpacing.sm },
  btn: {
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md,
    paddingHorizontal: CappSpacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  btnMain: { flex: 1.2, backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  btnMainText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 14 },
  btnSecondary: { flex: 1, backgroundColor: CappColors.surface, borderColor: CappColors.border },
  btnSecondaryText: { color: CappColors.textPrimary, fontWeight: '600' },
  btnGhost: { backgroundColor: 'transparent', borderColor: CappColors.border },
  btnGhostText: { color: CappColors.textSecondary, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.1 },
  sectionRight: { color: CappColors.accent, fontSize: 11, fontWeight: '600' },
  listCard: {
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge,
    paddingHorizontal: CappSpacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CappSpacing.md,
    borderBottomColor: CappColors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: CappSpacing.md,
  },
  rowLast: { borderBottomWidth: 0 },
  rowActive: { backgroundColor: 'rgba(198, 241, 53, 0.06)' },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: { backgroundColor: CappColors.accent },
  badgeDone: { backgroundColor: '#1A2A08' },
  badgeText: { color: CappColors.textSecondary, fontWeight: '700', fontSize: 11 },
  badgeTextActive: { color: CappColors.textOnAccent },
  rowBody: { flex: 1 },
  rowTitle: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '500' },
  rowTitleDone: { color: CappColors.textSecondary },
  rowSub: { color: CappColors.textSecondary, fontSize: 11, marginTop: 2 },
  stateText: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600' },
  stateTextActive: { color: CappColors.accent },
  doneCard: {
    borderRadius: CappSpacing.cornerLarge,
    borderWidth: 1,
    borderColor: CappColors.accentMuted,
    backgroundColor: 'rgba(198, 241, 53, 0.08)',
    padding: CappSpacing.lg,
  },
  doneTitle: { color: CappColors.accent, fontSize: 16, fontWeight: '700' },
  doneSub: { color: CappColors.accentMuted, marginTop: CappSpacing.xs, marginBottom: CappSpacing.lg },
  finishBtn: {
    backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 14 },
});

