import { useCallback, useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View, ActivityIndicator, Pressable, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getExerciseById, WORKOUT_TEMPLATES } from '../data/workouts';
import { useHealth } from '../hooks/useHealth';
import { useWorkoutHistory } from '../hooks/useWorkoutHistory';
import { useProfile } from '../hooks/useProfile';
import { CappColors, CappSpacing } from '../theme';

export default function HomeScreen() {
  const { healthData, loading: healthLoading } = useHealth();
  const { history, refresh: refreshHistory } = useWorkoutHistory();
  const { profile, updateProfile } = useProfile();
  
  const [showSettings, setShowSettings] = useState(false);
  const [tempName, setTempName] = useState('');

  useEffect(() => {
    setTempName(profile.name);
  }, [profile.name]);

  const today = WORKOUT_TEMPLATES[0];

  useFocusEffect(
    useCallback(() => {
      refreshHistory();
    }, [refreshHistory])
  );

  const handleSaveProfile = () => {
    updateProfile({ name: tempName });
    setShowSettings(false);
  };
  
  const rows = today.exercises
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((row) => {
      const exercise = getExerciseById(row.exerciseId);
      const name = exercise?.name ?? row.exerciseId;
      const detail =
        row.reps != null ? `${row.sets} x ${row.reps} reps` : `${row.sets} x ${row.durationSec ?? 0}s`;
      return { id: row.exerciseId, name, detail };
    });

  if (healthLoading && !healthData) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator color={CappColors.accent} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const isConnected = healthData?.isConnected ?? false;
  const score = isConnected ? healthData?.readinessScore ?? 0 : 0;
  
  const getMessage = (s: number) => {
    if (!isConnected) return "Connect health data to see your readiness";
    if (s > 80) return "Great — you're ready to train hard today";
    if (s > 60) return "Feeling good — a steady session is recommended";
    return "Recovery needed — consider a light mobility day";
  };

  const chips = isConnected ? [
    `HRV ${healthData?.hrv}ms`,
    `Sleep ${healthData?.sleepHours}h`,
    `Resting HR ${healthData?.restingHR}`,
  ] : ['No health data connected'];

  const stats = [
    { label: 'Day streak', value: '12', delta: 'Personal best' },
    { label: 'Completed', value: history.length.toString(), delta: 'Sessions' },
    { label: 'Skills unlocked', value: isConnected ? '7' : '?', delta: '2 close to next' },
    { label: 'Weekly Goal', value: `${history.length}/${profile.weeklyGoalSessions}`, delta: 'Sessions' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 110 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>GOOD MORNING</Text>
            <Text style={styles.username}>{profile.name}</Text>
          </View>
          <Pressable style={styles.profileBtn} onPress={() => {
            setTempName(profile.name);
            setShowSettings(true);
          }}>
            <View style={styles.profileAvatar}>
              <Text style={styles.avatarText}>{profile.name.charAt(0).toUpperCase()}</Text>
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.readinessOuter}>
          <LinearGradient
            colors={[CappColors.readinessGradientStart, CappColors.readinessGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.readinessGradient}
          >
            <Text style={styles.readinessLabel}>TODAY'S READINESS</Text>

            <View style={styles.scoreRow}>
              <View style={styles.scoreMain}>
                <Text style={styles.scoreNum}>{isConnected ? score : '--'}</Text>
                {isConnected && <Text style={styles.scorePct}>%</Text>}
              </View>
            </View>

            <View style={styles.barBlock}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${score}%` }]} />
              </View>
              <Text style={styles.readinessSub}>{getMessage(score)}</Text>
            </View>

            <View style={styles.chips}>
              {chips.map((chip) => (
                <Chip key={chip} label={chip} />
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.statsGrid}>
          {stats.map((stat, i) => (
            <Animated.View 
              key={stat.label} 
              entering={FadeInDown.delay(200 + i * 50).duration(600)} 
              style={styles.statCard}
            >
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statDelta}>{stat.delta}</Text>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(400).duration(600)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>TODAY'S WORKOUT</Text>
            <View style={styles.focusPill}>
              <Text style={styles.focusPillText}>{today.focus}</Text>
            </View>
          </View>

          <View style={styles.todayCard}>
            {rows.map((row, index) => (
              <View key={row.id} style={[styles.exerciseRow, index === rows.length - 1 && styles.exerciseRowLast]}>
                <View style={[styles.dot, index === rows.length - 1 && styles.dotMuted]} />
                <Text style={[styles.exerciseName, index === rows.length - 1 && styles.exerciseNameMuted]}>
                  {row.name}
                </Text>
                <Text style={[styles.exerciseDetail, index === rows.length - 1 && styles.exerciseDetailMuted]}>
                  {row.detail}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {history.length > 0 && (
          <Animated.View entering={FadeInDown.delay(500).duration(600)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            </View>
            <View style={styles.historyList}>
              {history.slice(0, 3).map((item) => (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyFocus}>{item.focus}</Text>
                    <Text style={styles.historyMeta}>
                      {Math.floor(item.durationSec / 60)}m • {item.totalSets} sets • {new Date(item.completedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.historyBadge}>
                    <Text style={styles.historyBadgeText}>✓</Text>
                  </View>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      <Modal
        visible={showSettings}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Settings</Text>
            
            <Text style={styles.inputLabel}>Your Name</Text>
            <TextInput
              style={styles.input}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Enter name"
              placeholderTextColor="#666"
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.modalBtnCancel} onPress={() => setShowSettings(false)}>
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalBtnConfirm} onPress={handleSaveProfile}>
                <Text style={styles.modalBtnConfirmText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}



function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: CappColors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: CappSpacing.xl,
    paddingBottom: CappSpacing.xxl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginTop: CappSpacing.sm,
    marginBottom: CappSpacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: CappColors.textSecondary,
    fontSize: 13,
    letterSpacing: 2,
    fontWeight: '500',
  },
  username: {
    marginTop: CappSpacing.xxs,
    color: CappColors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
  },
  profileBtn: {
    width: 40,
    height: 40,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CappColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: CappColors.textOnAccent,
    fontWeight: '800',
    fontSize: 18,
  },
  readinessOuter: {
    borderRadius: CappSpacing.cornerLarge,
    borderWidth: 1,
    borderColor: CappColors.readinessBorder,
    overflow: 'hidden',
  },
  readinessGradient: {
    padding: CappSpacing.xl,
  },
  readinessLabel: {
    color: CappColors.accentMuted,
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: '600',
  },
  scoreRow: {
    marginTop: CappSpacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  scoreMain: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  scoreNum: {
    color: CappColors.accent,
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 56,
  },
  scorePct: {
    color: CappColors.accent,
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
    marginLeft: 2,
  },
  barBlock: {
    marginTop: CappSpacing.md,
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: CappColors.readinessBarTrack,
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: CappColors.accent,
  },
  readinessSub: {
    marginTop: CappSpacing.sm,
    color: CappColors.accentMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CappSpacing.sm,
    marginTop: CappSpacing.md,
  },
  chip: {
    paddingHorizontal: CappSpacing.md + 2,
    paddingVertical: CappSpacing.xs + 2,
    borderRadius: 999,
    backgroundColor: 'rgba(198, 241, 53, 0.12)',
  },
  chipText: {
    color: CappColors.accent,
    fontSize: 10,
    fontWeight: '500',
  },
  statsGrid: {
    marginTop: CappSpacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CappSpacing.sm,
  },
  statCard: {
    width: '48%',
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium,
    padding: CappSpacing.lg,
  },
  statValue: {
    color: CappColors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    marginTop: CappSpacing.xs,
    color: CappColors.textSecondary,
    fontSize: 12,
  },
  statDelta: {
    marginTop: CappSpacing.xs,
    color: CappColors.accent,
    fontSize: 11,
    fontWeight: '500',
  },
  sectionHeader: {
    marginTop: CappSpacing.xl,
    marginBottom: CappSpacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    color: CappColors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  focusPill: {
    borderRadius: 999,
    paddingHorizontal: CappSpacing.md,
    paddingVertical: CappSpacing.xs + 1,
    backgroundColor: 'rgba(198, 241, 53, 0.12)',
  },
  focusPillText: {
    color: CappColors.accent,
    fontSize: 10,
    fontWeight: '600',
  },
  todayCard: {
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge,
    paddingHorizontal: CappSpacing.lg,
    paddingVertical: CappSpacing.sm,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: CappSpacing.sm,
    borderBottomColor: CappColors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: CappSpacing.md,
  },
  exerciseRowLast: {
    borderBottomWidth: 0,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: CappColors.accent,
  },
  dotMuted: {
    backgroundColor: CappColors.borderMuted,
  },
  exerciseName: {
    flex: 1,
    color: CappColors.textPrimary,
    fontSize: 14,
  },
  exerciseNameMuted: {
    color: CappColors.textSecondary,
  },
  exerciseDetail: {
    color: CappColors.textSecondary,
    fontSize: 12,
  },
  exerciseDetailMuted: {
    color: CappColors.textTertiary,
  },
  historyList: {
    gap: CappSpacing.sm,
  },
  historyCard: {
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: CappSpacing.md,
  },
  historyInfo: {
    flex: 1,
  },
  historyFocus: {
    color: CappColors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  historyMeta: {
    color: CappColors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  historyBadge: {
    width: 28,
    height: 28,
    borderRadius: 28,
    backgroundColor: '#1A2A08',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBadgeText: {
    color: CappColors.accent,
    fontWeight: '800',
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: CappSpacing.xl,
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.xl,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalTitle: {
    color: CappColors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: CappSpacing.xl,
  },
  inputLabel: {
    color: CappColors.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0D0D0D',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: CappSpacing.md,
    color: CappColors.textPrimary,
    fontSize: 16,
    marginBottom: CappSpacing.xl,
  },
  modalActions: {
    flexDirection: 'row',
    gap: CappSpacing.md,
  },
  modalBtnCancel: {
    flex: 1,
    paddingVertical: CappSpacing.md,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalBtnCancelText: {
    color: CappColors.textSecondary,
    fontWeight: '600',
  },
  modalBtnConfirm: {
    flex: 2,
    backgroundColor: CappColors.accent,
    paddingVertical: CappSpacing.md,
    alignItems: 'center',
    borderRadius: 8,
  },
  modalBtnConfirmText: {
    color: CappColors.textOnAccent,
    fontWeight: '700',
  },
});


