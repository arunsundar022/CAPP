import { useState } from 'react';
import {
  Modal, Pressable, ScrollView, StyleSheet, Text,
  TextInput, View, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutHistory } from '../hooks/useWorkoutHistory';
import { useSkills } from '../hooks/useSkills';
import { useBodyMetrics } from '../hooks/useBodyMetrics';
import { useProgramProgress } from '../hooks/useProgramProgress';
import { CappColors, CappSpacing } from '../theme';

// ─── Weekly volume helper ──────────────────────────────────────────────────
function buildWeeklyVolume(history: { completedAt: string; totalSets: number }[]) {
  const weeks: Record<string, number> = {};
  history.forEach((s) => {
    const d = new Date(s.completedAt);
    const startOfWeek = new Date(d);
    startOfWeek.setDate(d.getDate() - d.getDay());
    const label = `${startOfWeek.getMonth() + 1}/${startOfWeek.getDate()}`;
    weeks[label] = (weeks[label] ?? 0) + s.totalSets;
  });
  const entries = Object.entries(weeks).slice(-8);
  const max = Math.max(...entries.map(([, v]) => v), 1);
  return entries.map(([label, value]) => ({ label, value, pct: value / max }));
}

// ─── Streak helper ──────────────────────────────────────────────────────────
function calcStreak(history: { completedAt: string }[]): number {
  if (!history.length) return 0;
  const sorted = [...history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  let streak = 0;
  let prev = new Date();
  prev.setHours(0, 0, 0, 0);
  for (const s of sorted) {
    const d = new Date(s.completedAt);
    d.setHours(0, 0, 0, 0);
    if ((prev.getTime() - d.getTime()) / 86400000 <= 1) { streak++; prev = d; }
    else break;
  }
  return streak;
}

function calcWeekSessions(history: { completedAt: string }[]): number {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  return history.filter((s) => new Date(s.completedAt) >= weekAgo).length;
}

// ─── Simple bar chart ─────────────────────────────────────────────────────
function BarChart({ data }: { data: { label: string; value: number; pct: number }[] }) {
  if (!data.length) return null;
  return (
    <View style={barStyles.container}>
      <View style={barStyles.bars}>
        {data.map((d) => (
          <View key={d.label} style={barStyles.barCol}>
            <Text style={barStyles.barValue}>{d.value}</Text>
            <View style={barStyles.barTrack}>
              <View style={[barStyles.barFill, { height: `${Math.max(d.pct * 100, 4)}%` }]} />
            </View>
            <Text style={barStyles.barLabel}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
const barStyles = StyleSheet.create({
  container: { paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.lg },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 4 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barValue: { color: CappColors.textTertiary, fontSize: 9 },
  barTrack: {
    flex: 1, width: '100%', backgroundColor: CappColors.border,
    borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end',
  },
  barFill: { width: '100%', backgroundColor: CappColors.accent, borderRadius: 4 },
  barLabel: { color: CappColors.textTertiary, fontSize: 8, textAlign: 'center' },
});

// ─── Simple line chart ────────────────────────────────────────────────────
function LineChart({ data }: { data: { date: string; value: number }[] }) {
  if (data.length < 2) return null;
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  return (
    <View style={lineStyles.container}>
      <Text style={lineStyles.maxLabel}>{max.toFixed(1)}</Text>
      <View style={lineStyles.track}>
        {data.map((d, i) => {
          const pct = (d.value - min) / range;
          return (
            <View key={i} style={lineStyles.pointCol}>
              <View style={[lineStyles.point, { bottom: `${pct * 80}%` }]} />
            </View>
          );
        })}
      </View>
      <Text style={lineStyles.minLabel}>{min.toFixed(1)}</Text>
      <View style={lineStyles.dateRow}>
        {[data[0], data[data.length - 1]].map((d) => (
          <Text key={d.date} style={lineStyles.dateLabel}>
            {new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </Text>
        ))}
      </View>
    </View>
  );
}
const lineStyles = StyleSheet.create({
  container: { paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.md },
  maxLabel: { color: CappColors.textTertiary, fontSize: 10, marginBottom: 2 },
  minLabel: { color: CappColors.textTertiary, fontSize: 10, marginTop: 2 },
  track: {
    height: 80, flexDirection: 'row', alignItems: 'flex-end',
    borderBottomWidth: 1, borderBottomColor: CappColors.border, position: 'relative',
  },
  pointCol: { flex: 1, height: '100%', position: 'relative' },
  point: {
    position: 'absolute', width: 8, height: 8, borderRadius: 4,
    backgroundColor: CappColors.accent, alignSelf: 'center',
  },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: CappSpacing.xs },
  dateLabel: { color: CappColors.textTertiary, fontSize: 10 },
});

// ─── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, accent }: { icon: string; label: string; value: string; accent?: boolean }) {
  return (
    <View style={[statStyles.card, accent && statStyles.cardAccent]}>
      <Ionicons name={icon as any} size={20} color={accent ? CappColors.textOnAccent : CappColors.accent} />
      <Text style={[statStyles.value, accent && statStyles.valueAccent]}>{value}</Text>
      <Text style={[statStyles.label, accent && statStyles.labelAccent]}>{label}</Text>
    </View>
  );
}
const statStyles = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: CappColors.surface, borderWidth: 1,
    borderColor: CappColors.border, borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.lg, alignItems: 'center', gap: CappSpacing.xs,
  },
  cardAccent: { backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  value: { color: CappColors.textPrimary, fontSize: 22, fontWeight: '800' },
  valueAccent: { color: CappColors.textOnAccent },
  label: { color: CappColors.textSecondary, fontSize: 11, textAlign: 'center' },
  labelAccent: { color: CappColors.textOnAccent },
});

// ─── Log weight modal ────────────────────────────────────────────────────────
function LogWeightModal({ visible, onClose, onSave }: { visible: boolean; onClose: () => void; onSave: (v: number) => void }) {
  const [value, setValue] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={modalStyles.overlay}>
          <View style={modalStyles.sheet}>
            <Text style={modalStyles.title}>Log Body Weight</Text>
            <TextInput
              style={modalStyles.input}
              value={value}
              onChangeText={setValue}
              placeholder="e.g. 75.5"
              placeholderTextColor="#444"
              keyboardType="decimal-pad"
              autoFocus
            />
            <Text style={modalStyles.unit}>kg</Text>
            <View style={modalStyles.actions}>
              <Pressable style={modalStyles.cancelBtn} onPress={onClose}>
                <Text style={modalStyles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[modalStyles.saveBtn, !value && modalStyles.saveBtnDisabled]}
                onPress={() => { if (value) { onSave(parseFloat(value)); onClose(); setValue(''); } }}
                disabled={!value}
              >
                <Text style={modalStyles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const modalStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.8)' },
  sheet: {
    backgroundColor: '#1A1A1A', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: CappSpacing.xl, gap: CappSpacing.md,
    borderWidth: 1, borderBottomWidth: 0, borderColor: '#333',
  },
  title: { color: CappColors.textPrimary, fontSize: 18, fontWeight: '700' },
  input: {
    backgroundColor: CappColors.background, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, padding: CappSpacing.md,
    color: CappColors.textPrimary, fontSize: 24, fontWeight: '700', textAlign: 'center',
  },
  unit: { color: CappColors.textSecondary, fontSize: 13, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: CappSpacing.md },
  cancelBtn: {
    flex: 1, borderWidth: 1, borderColor: '#333', borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md, alignItems: 'center',
  },
  cancelText: { color: CappColors.textSecondary, fontWeight: '600' },
  saveBtn: {
    flex: 2, backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md, alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { color: CappColors.textOnAccent, fontWeight: '700' },
});

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function ProgressScreen() {
  const { history } = useWorkoutHistory();
  const { nodes } = useSkills();
  const { logMetric, getHistory, latest } = useBodyMetrics();
  const { program, progress, completionPercent } = useProgramProgress();
  const [showWeightModal, setShowWeightModal] = useState(false);

  const volumeData = buildWeeklyVolume(history);
  const streak = calcStreak(history);
  const weekSessions = calcWeekSessions(history);
  const unlockedSkills = nodes.filter((n) => n.state === 'unlocked').length;
  const weightHistory = getHistory('weight_kg');
  const latestWeight = latest('weight_kg');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>PROGRESS</Text>
        <Text style={styles.title}>Your Journey</Text>

        {/* Headline stats */}
        <View style={styles.statsRow}>
          <StatCard icon="flame" label="Day Streak" value={String(streak)} accent />
          <StatCard icon="calendar-outline" label="This Week" value={String(weekSessions)} />
          <StatCard icon="trophy-outline" label="Skills" value={String(unlockedSkills)} />
        </View>

        {/* Programme progress */}
        {program && progress && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CURRENT PROGRAMME</Text>
            <View style={styles.programCard}>
              <View style={styles.programHeader}>
                <View style={styles.programInfo}>
                  <Text style={styles.programName}>{program.name}</Text>
                  <Text style={styles.programMeta}>
                    Week {progress.currentWeek} of {program.durationWeeks} · {progress.completedDays.length} sessions done
                  </Text>
                </View>
                <Text style={styles.programPct}>{completionPercent}%</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${completionPercent}%` }]} />
              </View>
            </View>
          </View>
        )}

        {/* Volume chart */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>WEEKLY VOLUME (SETS)</Text>
          {volumeData.length > 0 ? (
            <View style={styles.chartCard}>
              <BarChart data={volumeData} />
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Ionicons name="bar-chart-outline" size={36} color={CappColors.border} />
              <Text style={styles.emptyChartText}>Complete workouts to see your volume trend</Text>
            </View>
          )}
        </View>

        {/* Skill breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SKILL PROGRESS</Text>
          <View style={styles.skillGrid}>
            {(['pull', 'push', 'core', 'legs'] as const).map((domain) => {
              const domainNodes = nodes.filter((n) => n.domain === domain);
              const unlocked = domainNodes.filter((n) => n.state === 'unlocked').length;
              const total = domainNodes.length;
              const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;
              const ICONS: Record<string, string> = { pull: 'arrow-up-circle', push: 'arrow-down-circle', core: 'ellipse', legs: 'walk' };
              return (
                <View key={domain} style={styles.skillCard}>
                  <Ionicons name={ICONS[domain] as any} size={20} color={CappColors.accent} />
                  <Text style={styles.skillDomain}>{domain.toUpperCase()}</Text>
                  <Text style={styles.skillCount}>{unlocked}/{total}</Text>
                  <View style={styles.skillBarTrack}>
                    <View style={[styles.skillBarFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Body weight */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>BODY WEIGHT</Text>
            <Pressable onPress={() => setShowWeightModal(true)} style={styles.logBtn}>
              <Ionicons name="add" size={14} color={CappColors.accent} />
              <Text style={styles.logBtnText}>Log</Text>
            </Pressable>
          </View>

          {latestWeight && (
            <View style={styles.latestWeightRow}>
              <Text style={styles.latestWeightValue}>{latestWeight.value.toFixed(1)}</Text>
              <Text style={styles.latestWeightUnit}>kg</Text>
              <Text style={styles.latestWeightDate}>
                {new Date(latestWeight.recordedAt).toLocaleDateString()}
              </Text>
            </View>
          )}

          {weightHistory.length > 1 ? (
            <View style={styles.chartCard}>
              <LineChart data={weightHistory.map((m) => ({ date: m.recordedAt, value: m.value }))} />
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Ionicons name="scale-outline" size={36} color={CappColors.border} />
              <Text style={styles.emptyChartText}>
                {latestWeight ? 'Log more entries to see your weight trend' : 'Tap Log to record your weight'}
              </Text>
            </View>
          )}
        </View>

        {/* Recent sessions */}
        {history.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            <View style={styles.sessionList}>
              {history.slice(0, 5).map((s, i) => (
                <View key={s.id} style={[styles.sessionRow, i === Math.min(history.length, 5) - 1 && styles.sessionRowLast]}>
                  <View style={styles.sessionDot} />
                  <View style={styles.sessionInfo}>
                    <Text style={styles.sessionFocus}>{s.focus}</Text>
                    <Text style={styles.sessionMeta}>
                      {Math.floor(s.durationSec / 60)}m · {s.totalSets} sets · {new Date(s.completedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  {(s.totalVolumeKg ?? 0) > 0 && (
                    <Text style={styles.sessionVolume}>{s.totalVolumeKg?.toFixed(0)}kg</Text>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <LogWeightModal
        visible={showWeightModal}
        onClose={() => setShowWeightModal(false)}
        onSave={(v) => logMetric('weight_kg', v)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.xl },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700', marginTop: -CappSpacing.md },
  statsRow: { flexDirection: 'row', gap: CappSpacing.sm },
  section: { gap: CappSpacing.sm },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.xs + 2,
    borderRadius: 999, borderWidth: 1, borderColor: CappColors.accent,
  },
  logBtnText: { color: CappColors.accent, fontSize: 12, fontWeight: '600' },
  programCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, gap: CappSpacing.md,
  },
  programHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  programInfo: { flex: 1 },
  programName: { color: CappColors.textPrimary, fontSize: 15, fontWeight: '600' },
  programMeta: { color: CappColors.textSecondary, fontSize: 12, marginTop: 2 },
  programPct: { color: CappColors.accent, fontSize: 20, fontWeight: '800' },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: CappColors.border, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: CappColors.accent },
  chartCard: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, overflow: 'hidden',
  },
  emptyChart: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.xxl,
    alignItems: 'center', gap: CappSpacing.sm,
  },
  emptyChartText: { color: CappColors.textTertiary, fontSize: 13, textAlign: 'center' },
  skillGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm },
  skillCard: {
    width: '47%', backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, gap: CappSpacing.sm,
  },
  skillDomain: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  skillCount: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700' },
  skillBarTrack: { height: 4, borderRadius: 2, backgroundColor: CappColors.border, overflow: 'hidden' },
  skillBarFill: { height: 4, borderRadius: 2, backgroundColor: CappColors.accent },
  latestWeightRow: { flexDirection: 'row', alignItems: 'flex-end', gap: CappSpacing.sm },
  latestWeightValue: { color: CappColors.textPrimary, fontSize: 32, fontWeight: '800' },
  latestWeightUnit: { color: CappColors.textSecondary, fontSize: 16, marginBottom: 4 },
  latestWeightDate: { color: CappColors.textTertiary, fontSize: 12, marginBottom: 4, marginLeft: CappSpacing.sm },
  sessionList: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, paddingHorizontal: CappSpacing.lg,
  },
  sessionRow: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    paddingVertical: CappSpacing.md,
    borderBottomWidth: 1, borderBottomColor: CappColors.border,
  },
  sessionRowLast: { borderBottomWidth: 0 },
  sessionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: CappColors.accent },
  sessionInfo: { flex: 1 },
  sessionFocus: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '500' },
  sessionMeta: { color: CappColors.textSecondary, fontSize: 11, marginTop: 2 },
  sessionVolume: { color: CappColors.accent, fontSize: 12, fontWeight: '600' },
});
