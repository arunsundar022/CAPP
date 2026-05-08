import { useState } from 'react';
import {
  Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../context/AuthContext';
import { useWorkoutHistory } from '../hooks/useWorkoutHistory';
import { useSkills } from '../hooks/useSkills';
import { CappColors, CappSpacing } from '../theme';

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Lose Weight', muscle: 'Build Muscle', strength: 'Get Stronger',
  skill: 'Learn Skills', general_fitness: 'Stay Fit',
};
const LEVEL_LABELS: Record<string, string> = {
  never_trained: 'Complete Beginner', beginner: 'Beginner',
  intermediate: 'Intermediate', advanced: 'Advanced',
};
const EQUIP_LABELS: Record<string, string> = {
  none: 'Bodyweight', pull_up_bar: 'Pull-up Bar', parallel_bars: 'Parallel Bars',
  dip_bars: 'Dip Bars', gymnastic_rings: 'Rings', resistance_bands: 'Bands', jump_rope: 'Jump Rope',
};

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={16} color={CappColors.textSecondary} style={styles.infoIcon} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { profile, updateProfile } = useProfile();
  const { user, signOut } = useAuth();
  const { history } = useWorkoutHistory();
  const { nodes } = useSkills();

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  const unlockedCount = nodes.filter((n) => n.state === 'unlocked').length;
  const totalSets = history.reduce((acc, s) => acc + s.totalSets, 0);

  const handleSaveName = () => {
    if (tempName.trim()) updateProfile({ name: tempName.trim() });
    setEditingName(false);
  };

  const handleSignOut = () => {
    Alert.alert('Sign out?', 'Your local data will be preserved.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <Pressable onPress={() => navigation.goBack()} style={styles.backRow}>
          <Ionicons name="arrow-back" size={22} color={CappColors.textPrimary} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        {/* Avatar + name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetter}>{profile.name.charAt(0).toUpperCase()}</Text>
          </View>
          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                style={styles.nameInput}
                value={tempName}
                onChangeText={setTempName}
                autoFocus
                onBlur={handleSaveName}
                onSubmitEditing={handleSaveName}
              />
              <Pressable onPress={handleSaveName} style={styles.saveNameBtn}>
                <Ionicons name="checkmark" size={18} color={CappColors.textOnAccent} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => { setTempName(profile.name); setEditingName(true); }} style={styles.nameRow}>
              <Text style={styles.name}>{profile.name}</Text>
              <Ionicons name="pencil" size={14} color={CappColors.textSecondary} />
            </Pressable>
          )}
          {user?.email && <Text style={styles.email}>{user.email}</Text>}
          {user?.provider && (
            <View style={styles.providerBadge}>
              <Text style={styles.providerText}>{user.provider === 'guest' ? 'Guest account' : `${user.provider} sign-in`}</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBlock}>
            <Text style={styles.statValue}>{history.length}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statValue}>{totalSets}</Text>
            <Text style={styles.statLabel}>Total sets</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statValue}>{unlockedCount}</Text>
            <Text style={styles.statLabel}>Skills</Text>
          </View>
        </View>

        {/* Training profile */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TRAINING PROFILE</Text>
          <View style={styles.card}>
            {profile.fitnessGoal && (
              <InfoRow icon="flag-outline" label="Goal" value={GOAL_LABELS[profile.fitnessGoal] ?? profile.fitnessGoal} />
            )}
            {profile.fitnessLevel && (
              <InfoRow icon="trending-up-outline" label="Level" value={LEVEL_LABELS[profile.fitnessLevel] ?? profile.fitnessLevel} />
            )}
            {profile.sessionsPerWeek && (
              <InfoRow icon="calendar-outline" label="Schedule" value={`${profile.sessionsPerWeek} days/week`} />
            )}
            {profile.sessionDuration && (
              <InfoRow icon="time-outline" label="Session" value={`${profile.sessionDuration} min`} />
            )}
            {profile.equipment && profile.equipment.length > 0 && (
              <InfoRow
                icon="barbell-outline"
                label="Equipment"
                value={profile.equipment.map((e) => EQUIP_LABELS[e] ?? e).join(', ')}
              />
            )}
            {profile.injuryFlags && profile.injuryFlags.length > 0 && (
              <InfoRow
                icon="medical-outline"
                label="Injuries"
                value={profile.injuryFlags.join(', ')}
              />
            )}
            {profile.benchmarks && (
              <InfoRow
                icon="fitness-outline"
                label="Benchmarks"
                value={`${profile.benchmarks.pushUpMax ?? 0} push-ups · ${profile.benchmarks.pullUpMax ?? 0} pull-ups`}
              />
            )}
          </View>
        </View>

        {/* Weekly goal */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>WEEKLY GOAL</Text>
          <View style={styles.card}>
            <View style={styles.goalRow}>
              <Text style={styles.goalText}>{profile.weeklyGoalSessions} sessions per week</Text>
              <View style={styles.goalBtns}>
                <Pressable
                  style={styles.goalBtn}
                  onPress={() => updateProfile({ weeklyGoalSessions: Math.max(1, profile.weeklyGoalSessions - 1) })}
                >
                  <Ionicons name="remove" size={16} color={CappColors.textPrimary} />
                </Pressable>
                <Pressable
                  style={styles.goalBtn}
                  onPress={() => updateProfile({ weeklyGoalSessions: Math.min(7, profile.weeklyGoalSessions + 1) })}
                >
                  <Ionicons name="add" size={16} color={CappColors.textPrimary} />
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {/* Sign out */}
        <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={18} color={CappColors.negative} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>

        <Text style={styles.versionText}>CAPP v1.0.0 · Built with Expo SDK 54</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 60, gap: CappSpacing.xl },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  backText: { color: CappColors.textPrimary, fontSize: 15 },
  avatarSection: { alignItems: 'center', gap: CappSpacing.sm },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { color: CappColors.textOnAccent, fontSize: 36, fontWeight: '800' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  name: { color: CappColors.textPrimary, fontSize: 24, fontWeight: '700' },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm },
  nameInput: {
    color: CappColors.textPrimary, fontSize: 22, fontWeight: '700',
    borderBottomWidth: 2, borderBottomColor: CappColors.accent,
    paddingVertical: CappSpacing.xs, minWidth: 150, textAlign: 'center',
  },
  saveNameBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  email: { color: CappColors.textSecondary, fontSize: 13 },
  providerBadge: {
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.xs,
    backgroundColor: CappColors.surface, borderRadius: 999, borderWidth: 1, borderColor: CappColors.border,
  },
  providerText: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', backgroundColor: CappColors.surface,
    borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg,
  },
  statBlock: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { color: CappColors.textPrimary, fontSize: 24, fontWeight: '800' },
  statLabel: { color: CappColors.textSecondary, fontSize: 11 },
  statDivider: { width: 1, backgroundColor: CappColors.border, marginVertical: CappSpacing.xs },
  section: { gap: CappSpacing.sm },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  card: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, paddingHorizontal: CappSpacing.lg,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: CappSpacing.md,
    borderBottomWidth: 1, borderBottomColor: CappColors.border,
  },
  infoIcon: { marginRight: CappSpacing.sm },
  infoLabel: { color: CappColors.textSecondary, fontSize: 13, flex: 1 },
  infoValue: { color: CappColors.textPrimary, fontSize: 13, fontWeight: '500', maxWidth: '55%', textAlign: 'right' },
  goalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: CappSpacing.md,
  },
  goalText: { color: CappColors.textPrimary, fontSize: 14 },
  goalBtns: { flexDirection: 'row', gap: CappSpacing.sm },
  goalBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: CappColors.border, alignItems: 'center', justifyContent: 'center',
  },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: CappSpacing.sm, borderWidth: 1, borderColor: 'rgba(255,95,95,0.3)',
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.lg,
    backgroundColor: 'rgba(255,95,95,0.06)',
  },
  signOutText: { color: CappColors.negative, fontWeight: '600', fontSize: 15 },
  versionText: { color: CappColors.textTertiary, fontSize: 11, textAlign: 'center' },
});
