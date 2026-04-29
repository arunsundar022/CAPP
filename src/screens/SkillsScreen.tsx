import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type SkillDomain, type SkillNode } from '../data/skills';
import { useSkills } from '../hooks/useSkills';
import { CappColors, CappSpacing } from '../theme';

const DOMAINS: SkillDomain[] = ['pull', 'push', 'core', 'legs'];

export default function SkillsScreen() {
  const { nodes: allNodes, hydrated, completeNode } = useSkills();
  const [domain, setDomain] = useState<SkillDomain>('pull');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const nodes = useMemo(
    () =>
      allNodes.filter((n) => n.domain === domain).sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return a.name.localeCompare(b.name);
      }),
    [allNodes, domain]
  );

  const selected = useMemo(() => 
    nodes.find((n) => n.id === selectedId) ?? nodes.find((n) => n.state === 'active') ?? nodes[0] ?? null,
    [nodes, selectedId]
  );

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centered}>
          <ActivityIndicator color={CappColors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>SKILL TREE</Text>
        <Text style={styles.title}>Progressions</Text>
        <Text style={styles.sub}>Master each level to unlock the next progression.</Text>

        <View style={styles.tabs}>
          {DOMAINS.map((d) => {
            const active = d === domain;
            return (
              <Pressable
                key={d}
                onPress={() => {
                  setDomain(d);
                  setSelectedId(null);
                }}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{d.toUpperCase()}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.tree}>
          {nodes.map((node, idx) => {
            const isSelected = selected?.id === node.id;
            return (
              <View key={node.id}>
                <Pressable
                  onPress={() => setSelectedId(node.id)}
                  style={[
                    styles.node,
                    node.state === 'active' && styles.nodeActive,
                    node.state === 'locked' && styles.nodeLocked,
                    isSelected && styles.nodeSelected,
                  ]}
                >
                  <View style={styles.nodeHeader}>
                    <Text style={[styles.nodeName, node.state === 'locked' && styles.nodeNameLocked]}>
                      {node.name}
                    </Text>
                    {node.state === 'unlocked' && <Text style={styles.check}>✓</Text>}
                  </View>
                  <Text style={[styles.nodeProg, node.state === 'active' && styles.nodeProgActive]}>
                    {node.state === 'unlocked' ? 'Mastered' : node.progressText}
                  </Text>
                </Pressable>
                {idx < nodes.length - 1 ? (
                  <View style={[styles.connector, node.state === 'unlocked' && styles.connectorLit]} />
                ) : null}
              </View>
            );
          })}
        </View>

        {selected ? (
          <SkillDetail 
            node={selected} 
            onComplete={() => completeNode(selected.id)} 
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function SkillDetail({ node, onComplete }: { node: SkillNode; onComplete: () => void }) {
  const isMastered = node.state === 'unlocked';
  const isLocked = node.state === 'locked';

  return (
    <View style={styles.detailCard}>
      <View style={styles.detailHeader}>
        <View>
          <Text style={styles.detailTitle}>{node.name}</Text>
          <Text style={styles.detailSub}>Level {5 - node.row} Progression</Text>
        </View>
        {isMastered && (
          <View style={styles.masteredBadge}>
            <Text style={styles.masteredText}>MASTERED</Text>
          </View>
        )}
      </View>

      <View style={styles.detailBar}>
        <View 
          style={[
            styles.detailFill, 
            { width: isMastered ? '100%' : isLocked ? '0%' : '60%' }
          ]} 
        />
      </View>
      
      <Text style={styles.detailFoot}>
        {isLocked ? 'Complete previous level to unlock' : isMastered ? 'Skill mastered' : 'Currently training'}
      </Text>

      {!isMastered && !isLocked && (
        <Pressable style={styles.completeBtn} onPress={onComplete}>
          <Text style={styles.completeBtnText}>Mark as Mastered</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: CappSpacing.xl, paddingBottom: 110 },
  kicker: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700', marginTop: CappSpacing.xs },
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.xs, fontSize: 14 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: CappSpacing.sm, marginTop: CappSpacing.lg },
  tab: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: CappColors.border,
    backgroundColor: CappColors.surface,
    paddingHorizontal: CappSpacing.md,
    paddingVertical: CappSpacing.xs + 1,
  },
  tabActive: { borderColor: CappColors.accent, backgroundColor: CappColors.accent },
  tabText: { color: CappColors.textSecondary, fontSize: 11, fontWeight: '600' },
  tabTextActive: { color: CappColors.textOnAccent },
  tree: {
    marginTop: CappSpacing.lg,
    backgroundColor: CappColors.surface,
    borderRadius: CappSpacing.cornerLarge,
    borderWidth: 1,
    borderColor: CappColors.border,
    padding: CappSpacing.lg,
  },
  node: {
    borderWidth: 1,
    borderColor: CappColors.border,
    backgroundColor: '#0D0D0D',
    borderRadius: CappSpacing.cornerMedium,
    padding: CappSpacing.md,
  },
  nodeActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198, 241, 53, 0.08)' },
  nodeLocked: { opacity: 0.5, borderColor: CappColors.borderMuted },
  nodeSelected: { borderColor: CappColors.accent, borderWidth: 2 },
  nodeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nodeName: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  nodeNameLocked: { color: CappColors.textSecondary },
  check: { color: CappColors.accent, fontWeight: '800' },
  nodeProg: { color: CappColors.textSecondary, fontSize: 11, marginTop: 4 },
  nodeProgActive: { color: CappColors.accent },
  connector: {
    width: 2,
    height: 18,
    backgroundColor: CappColors.border,
    alignSelf: 'center',
  },
  connectorLit: { backgroundColor: CappColors.accent },
  detailCard: {
    marginTop: CappSpacing.lg,
    backgroundColor: CappColors.surface,
    borderWidth: 1,
    borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge,
    padding: CappSpacing.lg,
  },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  detailTitle: { color: CappColors.textPrimary, fontSize: 18, fontWeight: '700' },
  detailSub: { color: CappColors.textSecondary, marginTop: 2, fontSize: 12 },
  masteredBadge: {
    backgroundColor: 'rgba(198, 241, 53, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  masteredText: { color: CappColors.accent, fontSize: 10, fontWeight: '800' },
  detailBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: CappColors.border,
    marginTop: CappSpacing.lg,
    overflow: 'hidden',
  },
  detailFill: { height: 6, borderRadius: 3, backgroundColor: CappColors.accent },
  detailFoot: { color: CappColors.textSecondary, marginTop: CappSpacing.sm, fontSize: 12 },
  completeBtn: {
    marginTop: CappSpacing.lg,
    backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md,
    alignItems: 'center',
  },
  completeBtnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 14 },
});

