import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CappColors } from '../theme/colors';
import { CappSpacing } from '../theme/spacing';

/** Phase 1 parity: dark chrome + readiness card + chips (matches Swift ThemeSampleScreen). */
export default function ThemeSampleScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>GOOD MORNING</Text>
          <Text style={styles.username}>Alex</Text>
        </View>

        <View style={styles.readinessOuter}>
          <LinearGradient
            colors={[CappColors.readinessGradientStart, CappColors.readinessGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.readinessGradient}
          >
            <Text style={styles.readinessLabel}>TODAY'S READINESS</Text>

            <View style={styles.scoreRow}>
              <View style={styles.scoreMain}>
                <Text style={styles.scoreNum}>82</Text>
                <Text style={styles.scorePct}>%</Text>
              </View>
            </View>

            <View style={styles.barBlock}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: '82%' }]} />
              </View>
              <Text style={styles.readinessSub}>
                Great — you're ready to train hard today
              </Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.chips}>
          <Chip label="HRV 58ms" />
          <Chip label="Sleep 7.4h" />
          <Chip label="Resting HR 54" />
        </View>
      </ScrollView>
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
  header: {
    marginTop: CappSpacing.sm,
    marginBottom: CappSpacing.lg,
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
    marginTop: CappSpacing.xl,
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
});
