import { useCallback, useState } from 'react';
import {
  Modal, Pressable, ScrollView, StyleSheet,
  Text, TextInput, View, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from '../navigation/types';
import { useWorkoutSession } from '../hooks/useWorkoutSession';
import { useProgramProgress } from '../hooks/useProgramProgress';
import { useSkills } from '../hooks/useSkills';
import { useRepCounter } from '../hooks/useRepCounter';
import { CappColors, CappSpacing } from '../theme';

type Props = NativeStackScreenProps<WorkoutStackParamList, 'ActiveWorkout'>;

function formatElapsed(totalSec: number): string {
  const mm = Math.floor(totalSec / 60).toString().padStart(2, '0');
  const ss = (totalSec % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

// ─── SetRow ───────────────────────────────────────────────────────────────────
function SetRow({
  setIndex,
  input,
  prevReps,
  targetReps,
  onChangeReps,
  onChangeWeight,
  onLog,
}: {
  setIndex: number;
  input: { reps: number; weightKg: number; logged: boolean };
  prevReps: number;
  targetReps: number;
  onChangeReps: (v: number) => void;
  onChangeWeight: (v: number) => void;
  onLog: () => void;
}) {
  return (
    <View style={[setRowStyles.row, input.logged && setRowStyles.rowLogged]}>
      <Text style={setRowStyles.setNum}>Set {setIndex + 1}</Text>
      <View style={setRowStyles.inputGroup}>
        <Text style={setRowStyles.inputLabel}>Reps</Text>
        <TextInput
          style={setRowStyles.input}
          value={input.reps > 0 ? String(input.reps) : ''}
          onChangeText={(t) => onChangeReps(parseInt(t, 10) || 0)}
          keyboardType="numeric"
          placeholder={String(targetReps)}
          placeholderTextColor="#555"
          editable={!input.logged}
        />
        {prevReps > 0 && <Text style={setRowStyles.ghost}>last: {prevReps}</Text>}
      </View>
      <View style={setRowStyles.inputGroup}>
        <Text style={setRowStyles.inputLabel}>kg</Text>
        <TextInput
          style={setRowStyles.input}
          value={input.weightKg > 0 ? String(input.weightKg) : ''}
          onChangeText={(t) => onChangeWeight(parseFloat(t) || 0)}
          keyboardType="decimal-pad"
          placeholder="BW"
          placeholderTextColor="#555"
          editable={!input.logged}
        />
      </View>
      <Pressable
        style={[setRowStyles.logBtn, input.logged && setRowStyles.logBtnDone]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onLog();
        }}
        disabled={input.logged}
      >
        {input.logged
          ? <Ionicons name="checkmark" size={16} color={CappColors.textOnAccent} />
          : <Text style={setRowStyles.logBtnText}>Log</Text>
        }
      </Pressable>
    </View>
  );
}

const setRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm,
    paddingVertical: CappSpacing.sm,
    borderBottomWidth: 1, borderBottomColor: CappColors.border,
  },
  rowLogged: { opacity: 0.6 },
  setNum: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '600', width: 40 },
  inputGroup: { flex: 1, alignItems: 'center', gap: 2 },
  inputLabel: { color: CappColors.textTertiary, fontSize: 10, fontWeight: '600' },
  input: {
    width: '100%', backgroundColor: CappColors.background,
    borderWidth: 1, borderColor: CappColors.border,
    borderRadius: 8, paddingVertical: CappSpacing.xs + 2,
    paddingHorizontal: CappSpacing.sm, color: CappColors.textPrimary,
    fontSize: 15, fontWeight: '600', textAlign: 'center',
  },
  ghost: { color: CappColors.textTertiary, fontSize: 10 },
  logBtn: {
    width: 44, height: 36, borderRadius: 8,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  logBtnDone: { backgroundColor: '#1A2A08' },
  logBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 12 },
});

// ─── Calibration Modal ────────────────────────────────────────────────────────
function CalibrationModal({
  visible,
  progress,
  onCancel,
}: {
  visible: boolean;
  progress: number;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={calStyles.overlay}>
        <View style={calStyles.sheet}>
          <Text style={calStyles.title}>Calibrating Rep Counter</Text>
          <Text style={calStyles.sub}>
            Hold your phone naturally and do{' '}
            <Text style={calStyles.accent}>3 reps</Text> of this exercise.
            The app will auto-tune the sensor threshold to your movement.
          </Text>
          <View style={calStyles.dotsRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[calStyles.dot, i < progress && calStyles.dotFilled]}
              />
            ))}
          </View>
          <Text style={calStyles.hint}>
            {progress === 0 ? 'Waiting for first rep…'
              : progress === 1 ? 'Good! 2 more reps…'
              : progress === 2 ? 'Almost there! 1 more rep…'
              : 'Calibrated!'}
          </Text>
          <Pressable style={calStyles.cancelBtn} onPress={onCancel}>
            <Text style={calStyles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const calStyles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1A1A1A', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: CappSpacing.xl, gap: CappSpacing.lg,
    borderWidth: 1, borderBottomWidth: 0, borderColor: '#333',
  },
  title: { color: CappColors.textPrimary, fontSize: 18, fontWeight: '700' },
  sub: { color: CappColors.textSecondary, fontSize: 14, lineHeight: 20 },
  accent: { color: CappColors.accent, fontWeight: '700' },
  dotsRow: { flexDirection: 'row', gap: CappSpacing.md, justifyContent: 'center' },
  dot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: CappColors.border,
    backgroundColor: 'transparent',
  },
  dotFilled: { backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  hint: { color: CappColors.textSecondary, fontSize: 13, textAlign: 'center' },
  cancelBtn: { alignItems: 'center', paddingVertical: CappSpacing.md },
  cancelText: { color: CappColors.textSecondary, fontWeight: '600' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ActiveWorkoutScreen({ navigation }: Props) {
  const workout = useWorkoutSession();
  const { advance } = useProgramProgress();
  const { evaluateAfterWorkout } = useSkills();
  const [finishing, setFinishing] = useState(false);

  // Rep counter — scoped to the active exercise
  const activeExerciseId = workout.activeExercise?.exerciseId ?? '';
  const [repCounterEnabled, setRepCounterEnabled] = useState(false);
  const [showCalModal, setShowCalModal] = useState(false);

  // Find the first un-logged set index for auto-fill
  const firstUnloggedSetIndex = workout.activeExercise
    ? workout.exerciseStates
        .find((e) => e.exerciseId === activeExerciseId)
        ?.sets.findIndex((s) => !s.logged) ?? 0
    : 0;

  const counter = useRepCounter({
    exerciseId: activeExerciseId,
    onRep: (total) => {
      // Auto-fill the reps input for the current set
      if (firstUnloggedSetIndex >= 0) {
        workout.updateSetInput(activeExerciseId, firstUnloggedSetIndex, 'reps', total);
      }
    },
  });

  const handleToggleRepCounter = () => {
    if (repCounterEnabled) {
      counter.stop();
      setRepCounterEnabled(false);
    } else {
      if (!counter.isCalibrated) {
        setShowCalModal(true);
        counter.startCalibration();
      } else {
        counter.start();
        setRepCounterEnabled(true);
      }
    }
  };

  const handleCalibrationDone = () => {
    setShowCalModal(false);
    counter.start();
    setRepCounterEnabled(true);
  };

  const handleCancelCalibration = () => {
    counter.cancelCalibration();
    setShowCalModal(false);
  };

  // Close calibration modal when calibration completes
  if (showCalModal && counter.state === 'idle' && counter.isCalibrated) {
    handleCalibrationDone();
  }

  const handleFinish = useCallback(async () => {
    counter.stop();
    setFinishing(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const sessionId = await workout.finish();
    await Promise.all([advance(), evaluateAfterWorkout()]);
    navigation.replace('WorkoutSummary', { sessionId: sessionId ?? 'done' });
  }, [workout, advance, evaluateAfterWorkout, navigation, counter]);

  const handleReset = () => {
    Alert.alert('Reset session?', 'All logged sets will be lost.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => { counter.stop(); workout.reset(); } },
    ]);
  };

  if (!workout.hydrated) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}><Text style={styles.loadingText}>Loading workout…</Text></View>
      </SafeAreaView>
    );
  }
  if (!workout.template) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}><Text style={styles.loadingText}>Template not found.</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>WORKOUT</Text>
            <Text style={styles.title}>{workout.template.focus}</Text>
          </View>
          <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={CappColors.textSecondary} />
          </Pressable>
        </View>

        {/* Timer + controls */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>Session timer</Text>
          <Text style={styles.timerValue}>{formatElapsed(workout.elapsedSec)}</Text>
          <View style={styles.controlsRow}>
            <Pressable
              style={[styles.ctrlBtn, styles.ctrlBtnMain]}
              onPress={workout.isRunning ? workout.pause : workout.start}
            >
              <Ionicons name={workout.isRunning ? 'pause' : 'play'} size={18} color={CappColors.textOnAccent} />
              <Text style={styles.ctrlBtnMainText}>{workout.isRunning ? 'Pause' : 'Start'}</Text>
            </Pressable>
            <Pressable style={[styles.ctrlBtn, styles.ctrlBtnSecondary]} onPress={workout.next}>
              <Text style={styles.ctrlBtnSecText}>Next Exercise</Text>
            </Pressable>
            <Pressable style={[styles.ctrlBtn, styles.ctrlBtnGhost]} onPress={handleReset}>
              <Ionicons name="refresh" size={16} color={CappColors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Rest timer */}
        {workout.restRunning && (
          <View style={styles.restBanner}>
            <Text style={styles.restLabel}>Rest  {formatElapsed(workout.restSec)}</Text>
            <Pressable onPress={workout.skipRest} style={styles.skipRestBtn}>
              <Text style={styles.skipRestText}>Skip</Text>
            </Pressable>
          </View>
        )}

        {/* Exercise list */}
        {workout.exerciseStates.map((ex) => (
          <View
            key={ex.exerciseId}
            style={[
              styles.exerciseCard,
              ex.isActive && styles.exerciseCardActive,
              ex.completed && styles.exerciseCardDone,
            ]}
          >
            <View style={styles.exHeader}>
              <View style={[styles.exBadge, ex.completed && styles.exBadgeDone, ex.isActive && styles.exBadgeActive]}>
                {ex.completed
                  ? <Ionicons name="checkmark" size={14} color={CappColors.textOnAccent} />
                  : <Text style={[styles.exBadgeText, ex.isActive && styles.exBadgeTextActive]}>{ex.order}</Text>
                }
              </View>
              <View style={styles.exTitleBlock}>
                <Text style={[styles.exName, ex.completed && styles.exNameDone]}>{ex.name}</Text>
                <Text style={styles.exTarget}>{ex.target}</Text>
              </View>
              <View style={styles.exActions}>
                {/* Rep counter toggle — only on active exercise */}
                {ex.isActive && (
                  <Pressable
                    onPress={handleToggleRepCounter}
                    style={[styles.repBtn, repCounterEnabled && styles.repBtnActive]}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="phone-portrait-outline"
                      size={14}
                      color={repCounterEnabled ? CappColors.textOnAccent : CappColors.textSecondary}
                    />
                  </Pressable>
                )}
                <Pressable onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: ex.exerciseId })}>
                  <Ionicons name="information-circle-outline" size={20} color={CappColors.textTertiary} />
                </Pressable>
              </View>
            </View>

            {/* Rep counter live display */}
            {ex.isActive && repCounterEnabled && counter.state === 'active' && (
              <View style={styles.repCounterBanner}>
                <View style={styles.repCounterLeft}>
                  <Text style={styles.repCounterNum}>{counter.repCount}</Text>
                  <Text style={styles.repCounterLabel}>REPS COUNTED</Text>
                </View>
                <View style={styles.repCounterRight}>
                  <Text style={styles.repCounterHint}>Move phone with your body</Text>
                  <Pressable
                    onPress={() => { counter.reset(); counter.start(); }}
                    style={styles.repResetBtn}
                  >
                    <Text style={styles.repResetText}>Reset count</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {ex.isActive && (
              <View style={styles.setsContainer}>
                {ex.sets.map((set, si) => (
                  <SetRow
                    key={si}
                    setIndex={si}
                    input={set}
                    prevReps={0}
                    targetReps={ex.targetReps}
                    onChangeReps={(v) => workout.updateSetInput(ex.exerciseId, si, 'reps', v)}
                    onChangeWeight={(v) => workout.updateSetInput(ex.exerciseId, si, 'weightKg', v)}
                    onLog={() => {
                      counter.reset();
                      if (repCounterEnabled) counter.start();
                      workout.logSet(si);
                    }}
                  />
                ))}
              </View>
            )}
          </View>
        ))}

        {/* Finish */}
        {workout.isComplete && (
          <View style={styles.doneCard}>
            <Ionicons name="trophy" size={32} color={CappColors.accent} />
            <Text style={styles.doneTitle}>All exercises done!</Text>
            <Text style={styles.doneSub}>
              {workout.totalLoggedSets} sets logged · {formatElapsed(workout.elapsedSec)}
            </Text>
            <Pressable
              style={[styles.finishBtn, finishing && styles.finishBtnDisabled]}
              onPress={handleFinish}
              disabled={finishing}
            >
              <Text style={styles.finishBtnText}>{finishing ? 'Saving…' : 'Finish & Log Session'}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Calibration modal */}
      <CalibrationModal
        visible={showCalModal}
        progress={counter.calibProgress}
        onCancel={handleCancelCalibration}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: CappColors.textSecondary },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 26, fontWeight: '700' },
  closeBtn: { padding: CappSpacing.xs },
  timerCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xl, alignItems: 'center', gap: CappSpacing.md,
  },
  timerLabel: { color: CappColors.textSecondary, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  timerValue: { color: CappColors.textPrimary, fontSize: 52, fontWeight: '800' },
  controlsRow: { flexDirection: 'row', gap: CappSpacing.sm, width: '100%' },
  ctrlBtn: {
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.md,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  ctrlBtnMain: { flex: 1.5, backgroundColor: CappColors.accent, borderColor: CappColors.accent, flexDirection: 'row', gap: CappSpacing.sm },
  ctrlBtnMainText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 14 },
  ctrlBtnSecondary: { flex: 2, backgroundColor: CappColors.surface, borderColor: CappColors.border },
  ctrlBtnSecText: { color: CappColors.textPrimary, fontWeight: '600', fontSize: 13 },
  ctrlBtnGhost: { width: 44, backgroundColor: 'transparent', borderColor: CappColors.border },
  restBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(198,241,53,0.08)', borderWidth: 1, borderColor: 'rgba(198,241,53,0.3)',
    borderRadius: CappSpacing.cornerMedium, paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.md,
  },
  restLabel: { color: CappColors.accent, fontWeight: '700', fontSize: 15 },
  skipRestBtn: { paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.xs },
  skipRestText: { color: CappColors.textSecondary, fontSize: 13 },
  exerciseCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, overflow: 'hidden',
  },
  exerciseCardActive: { borderColor: CappColors.accent },
  exerciseCardDone: { opacity: 0.65 },
  exHeader: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md, padding: CappSpacing.md },
  exBadge: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  exBadgeDone: { backgroundColor: '#1A2A08' },
  exBadgeActive: { backgroundColor: CappColors.accent },
  exBadgeText: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '700' },
  exBadgeTextActive: { color: CappColors.textOnAccent },
  exTitleBlock: { flex: 1 },
  exName: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  exNameDone: { color: CappColors.textSecondary },
  exTarget: { color: CappColors.textSecondary, fontSize: 12, marginTop: 1 },
  exActions: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  repBtn: {
    width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    backgroundColor: CappColors.border, borderWidth: 1, borderColor: CappColors.border,
  },
  repBtnActive: { backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  // Rep counter live banner
  repCounterBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(198,241,53,0.08)', borderTopWidth: 1, borderTopColor: 'rgba(198,241,53,0.2)',
    paddingHorizontal: CappSpacing.lg, paddingVertical: CappSpacing.md, gap: CappSpacing.md,
  },
  repCounterLeft: { alignItems: 'center' },
  repCounterNum: { color: CappColors.accent, fontSize: 42, fontWeight: '800', lineHeight: 46 },
  repCounterLabel: { color: CappColors.accentMuted, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  repCounterRight: { flex: 1, gap: 4 },
  repCounterHint: { color: CappColors.textSecondary, fontSize: 12 },
  repResetBtn: {},
  repResetText: { color: CappColors.textTertiary, fontSize: 11, textDecorationLine: 'underline' },
  setsContainer: {
    borderTopWidth: 1, borderTopColor: CappColors.border,
    paddingHorizontal: CappSpacing.md, paddingBottom: CappSpacing.sm,
  },
  doneCard: {
    backgroundColor: 'rgba(198,241,53,0.08)', borderWidth: 1, borderColor: CappColors.accentMuted,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xl, alignItems: 'center', gap: CappSpacing.md,
  },
  doneTitle: { color: CappColors.accent, fontSize: 18, fontWeight: '700' },
  doneSub: { color: CappColors.accentMuted, fontSize: 13 },
  finishBtn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md, paddingHorizontal: CappSpacing.xxl, alignItems: 'center',
  },
  finishBtnDisabled: { opacity: 0.6 },
  finishBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 14 },
});
