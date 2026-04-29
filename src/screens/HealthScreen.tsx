import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useHealth } from '../hooks/useHealth';
import { CappColors, CappSpacing } from '../theme';

export default function HealthScreen() {
  const { healthData, loading, sync, disconnect } = useHealth();
  const [showModal, setShowModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = () => {
    setShowModal(true);
  };

  const confirmSync = async () => {
    setIsSyncing(true);
    await sync();
    setIsSyncing(false);
    setShowModal(false);
  };

  if (loading && !healthData) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator color={CappColors.accent} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const isConnected = healthData?.isConnected ?? false;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>HEALTH DATA</Text>
          <Text style={styles.title}>Vitality</Text>
        </View>

        <View style={styles.readinessCard}>
          <LinearGradient
            colors={['#1A1A1A', '#0D0D0D']}
            style={styles.cardGradient}
          >
            <View style={styles.scoreRow}>
              <View>
                <Text style={styles.scoreLabel}>Readiness Score</Text>
                <Text style={styles.scoreValue}>{isConnected ? healthData?.readinessScore : '--'}</Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{isConnected ? 'Optimal' : 'No Data'}</Text>
              </View>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: isConnected ? `${healthData?.readinessScore || 0}%` : '0%' }]} />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>RECOVERY METRICS</Text>
        </View>

        <View style={styles.grid}>
          <MetricCard 
            label="HRV" 
            value={isConnected ? `${healthData?.hrv}ms` : '--'} 
            sub="7-day avg: 54ms" 
            trend="up"
            connected={isConnected}
          />
          <MetricCard 
            label="Resting HR" 
            value={isConnected ? `${healthData?.restingHR} bpm` : '--'} 
            sub="Baseline: 56 bpm" 
            trend="down"
            connected={isConnected}
          />
          <MetricCard 
            label="Sleep" 
            value={isConnected ? `${healthData?.sleepHours}h` : '--'} 
            sub="82% efficiency" 
            trend="stable"
            connected={isConnected}
          />
          <MetricCard 
            label="Respiratory" 
            value={isConnected ? '14.2' : '--'} 
            sub="Normal range" 
            trend="stable"
            connected={isConnected}
          />
        </View>

        {!isConnected && (
          <Pressable style={styles.syncBtn} onPress={handleSync}>
            <Text style={styles.syncBtnText}>Connect Health Data</Text>
          </Pressable>
        )}

        {isConnected && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Data synced with Apple Health & Google Fit.</Text>
            <Pressable onPress={disconnect}>
              <Text style={styles.disconnectText}>Disconnect</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Connect Services</Text>
            <Text style={styles.modalSub}>
              CAPP needs permission to read your activity, heart rate, and sleep data to calculate your daily readiness.
            </Text>
            
            {isSyncing ? (
              <View style={styles.syncingState}>
                <ActivityIndicator color={CappColors.accent} size="large" />
                <Text style={styles.syncingText}>Requesting permissions...</Text>
              </View>
            ) : (
              <View style={styles.modalActions}>
                <Pressable style={styles.modalBtnCancel} onPress={() => setShowModal(false)}>
                  <Text style={styles.modalBtnCancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.modalBtnConfirm} onPress={confirmSync}>
                  <Text style={styles.modalBtnConfirmText}>Allow Access</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, sub, trend, connected }: { 
  label: string; 
  value: string; 
  sub: string; 
  trend: 'up' | 'down' | 'stable';
  connected: boolean;
}) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricSub}>{sub}</Text>
      {connected && (
        <View style={styles.trendIcon}>
          <Text style={[
            styles.trendText,
            trend === 'up' && { color: '#4ADE80' },
            trend === 'down' && { color: '#F87171' },
            trend === 'stable' && { color: CappColors.textSecondary }
          ]}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: CappSpacing.xl, paddingBottom: 110 },
  header: { marginBottom: CappSpacing.lg },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700', marginTop: CappSpacing.xs },
  readinessCard: {
    borderRadius: CappSpacing.cornerLarge,
    borderWidth: 1,
    borderColor: CappColors.border,
    overflow: 'hidden',
    marginBottom: CappSpacing.xl,
  },
  cardGradient: { padding: CappSpacing.xl },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: CappSpacing.lg },
  scoreLabel: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '600' },
  scoreValue: { color: CappColors.textPrimary, fontSize: 42, fontWeight: '800', marginTop: 4 },
  statusPill: {
    backgroundColor: 'rgba(198, 241, 53, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(198, 241, 53, 0.2)',
  },
  statusText: { color: CappColors.accent, fontSize: 11, fontWeight: '700' },
  barTrack: { height: 6, backgroundColor: '#333', borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: CappColors.accent, borderRadius: 3 },
  sectionHeader: { marginBottom: CappSpacing.md },
  sectionLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.md },
  metricCard: {
    width: '47%',
    backgroundColor: CappColors.surface,
    borderRadius: CappSpacing.cornerMedium,
    borderWidth: 1,
    borderColor: CappColors.border,
    padding: CappSpacing.lg,
    position: 'relative',
  },
  metricLabel: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600' },
  metricValue: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700', marginVertical: 6 },
  metricSub: { color: CappColors.textTertiary, fontSize: 10 },
  trendIcon: { position: 'absolute', top: 12, right: 12 },
  trendText: { fontSize: 16, fontWeight: '800' },
  syncBtn: {
    marginTop: CappSpacing.xxl,
    backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg,
    alignItems: 'center',
  },
  syncBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
  infoBox: { marginTop: CappSpacing.xl, alignItems: 'center' },
  infoText: { color: CappColors.textSecondary, fontSize: 12 },
  disconnectText: { color: '#F87171', fontSize: 12, marginTop: 8, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: CappSpacing.xl },
  modalContent: { 
    backgroundColor: '#1A1A1A', 
    borderRadius: CappSpacing.cornerLarge, 
    padding: CappSpacing.xl,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalTitle: { color: CappColors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: CappSpacing.md },
  modalSub: { color: CappColors.textSecondary, fontSize: 14, lineHeight: 20, marginBottom: CappSpacing.xl },
  modalActions: { flexDirection: 'row', gap: CappSpacing.md },
  modalBtnCancel: { flex: 1, paddingVertical: CappSpacing.md, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  modalBtnCancelText: { color: CappColors.textSecondary, fontWeight: '600' },
  modalBtnConfirm: { flex: 2, backgroundColor: CappColors.accent, paddingVertical: CappSpacing.md, alignItems: 'center', borderRadius: 8 },
  modalBtnConfirmText: { color: CappColors.textOnAccent, fontWeight: '700' },
  syncingState: { alignItems: 'center', paddingVertical: CappSpacing.lg },
  syncingText: { color: CappColors.textSecondary, marginTop: CappSpacing.md, fontSize: 13 },
});


