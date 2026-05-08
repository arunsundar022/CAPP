import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { WorkoutStackParamList } from '../navigation/types';
import {
  RICH_EXERCISES,
  getExercisesByCategory,
  getExercisesByDifficulty,
} from '../data/exercises';
import type { ExerciseCategory } from '../models/workout';
import type { RichExercise } from '../models/exercise';
import { CappColors, CappSpacing } from '../theme';

type NavProp = NativeStackNavigationProp<WorkoutStackParamList>;

const CATEGORIES: { value: ExerciseCategory | 'all'; label: string; icon: string }[] = [
  { value: 'all',  label: 'All',  icon: 'grid' },
  { value: 'pull', label: 'Pull', icon: 'arrow-up' },
  { value: 'push', label: 'Push', icon: 'arrow-down' },
  { value: 'core', label: 'Core', icon: 'ellipse' },
  { value: 'legs', label: 'Legs', icon: 'walk' },
];

const DIFFICULTY_LEVELS = [
  { value: 0,  label: 'All levels' },
  { value: 1,  label: 'Beginner' },
  { value: 3,  label: 'Intermediate' },
  { value: 5,  label: 'Advanced' },
];

const DIFF_LABEL = ['', 'Beginner', 'Beginner+', 'Intermediate', 'Advanced', 'Elite'];
const DIFF_COLOR = ['', '#4ADE80', '#86EFAC', '#FACC15', '#FB923C', '#F87171'];

function ExerciseCard({ ex, onPress }: { ex: RichExercise; onPress: () => void }) {
  return (
    <Pressable style={cardStyles.card} onPress={onPress}>
      <View style={cardStyles.imagePlaceholder}>
        <Ionicons name="barbell" size={24} color={CappColors.border} />
      </View>
      <View style={cardStyles.info}>
        <Text style={cardStyles.name} numberOfLines={1}>{ex.name}</Text>
        <Text style={cardStyles.muscles} numberOfLines={1}>
          {ex.musclesPrimary.slice(0, 2).map((m) => m.replace('_', ' ')).join(' · ')}
        </Text>
      </View>
      <View style={[cardStyles.diffBadge, { backgroundColor: DIFF_COLOR[ex.difficulty] + '22' }]}>
        <Text style={[cardStyles.diffText, { color: DIFF_COLOR[ex.difficulty] }]}>
          {DIFF_LABEL[ex.difficulty]}
        </Text>
      </View>
    </Pressable>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.md,
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.md,
  },
  imagePlaceholder: {
    width: 48, height: 48, borderRadius: CappSpacing.cornerSmall,
    backgroundColor: CappColors.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: CappColors.border,
  },
  info: { flex: 1 },
  name: { color: CappColors.textPrimary, fontSize: 14, fontWeight: '600' },
  muscles: { color: CappColors.textSecondary, fontSize: 11, marginTop: 2, textTransform: 'capitalize' },
  diffBadge: {
    paddingHorizontal: CappSpacing.sm, paddingVertical: 3,
    borderRadius: 999,
  },
  diffText: { fontSize: 10, fontWeight: '700' },
});

export default function LibraryScreen() {
  const navigation = useNavigation<NavProp>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ExerciseCategory | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState(0);

  const filtered = useMemo(() => {
    let list = category === 'all' ? RICH_EXERCISES : getExercisesByCategory(category);

    if (diffFilter > 0) {
      const range = diffFilter === 1 ? [1, 2] : diffFilter === 3 ? [3, 4] : [5, 5];
      list = list.filter((e) => e.difficulty >= range[0] && e.difficulty <= range[1]);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.musclesPrimary.some((m) => m.includes(q)) ||
          e.category.includes(q),
      );
    }

    return list;
  }, [query, category, diffFilter]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={16} color={CappColors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search exercises…"
          placeholderTextColor="#444"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Category tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.value}
            style={[styles.catChip, category === c.value && styles.catChipActive]}
            onPress={() => setCategory(c.value)}
          >
            <Ionicons name={c.icon as any} size={14} color={category === c.value ? CappColors.textOnAccent : CappColors.textSecondary} />
            <Text style={[styles.catChipText, category === c.value && styles.catChipTextActive]}>{c.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Difficulty filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.diffRow}>
        {DIFFICULTY_LEVELS.map((d) => (
          <Pressable
            key={d.value}
            style={[styles.diffChip, diffFilter === d.value && styles.diffChipActive]}
            onPress={() => setDiffFilter(d.value)}
          >
            <Text style={[styles.diffChipText, diffFilter === d.value && styles.diffChipTextActive]}>{d.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Results count */}
      <View style={styles.resultRow}>
        <Text style={styles.resultCount}>{filtered.length} exercise{filtered.length !== 1 ? 's' : ''}</Text>
      </View>

      {/* Exercise list */}
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.map((ex) => (
          <ExerciseCard
            key={ex.id}
            ex={ex}
            onPress={() => navigation.navigate('ExerciseDetail', { exerciseId: ex.id })}
          />
        ))}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={CappColors.border} />
            <Text style={styles.emptyText}>No exercises match your filters.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: CappSpacing.xl, marginTop: CappSpacing.md,
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, paddingHorizontal: CappSpacing.md,
  },
  searchIcon: { marginRight: CappSpacing.sm },
  searchInput: {
    flex: 1, paddingVertical: CappSpacing.md,
    color: CappColors.textPrimary, fontSize: 14,
  },
  catRow: { paddingHorizontal: CappSpacing.xl, paddingVertical: CappSpacing.md, gap: CappSpacing.sm },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: CappSpacing.xs + 2,
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.sm,
    borderRadius: 999, borderWidth: 1, borderColor: CappColors.border, backgroundColor: CappColors.surface,
  },
  catChipActive: { backgroundColor: CappColors.accent, borderColor: CappColors.accent },
  catChipText: { color: CappColors.textSecondary, fontSize: 13, fontWeight: '600' },
  catChipTextActive: { color: CappColors.textOnAccent },
  diffRow: { paddingHorizontal: CappSpacing.xl, gap: CappSpacing.sm, paddingBottom: CappSpacing.sm },
  diffChip: {
    paddingHorizontal: CappSpacing.md, paddingVertical: CappSpacing.xs + 2,
    borderRadius: 999, borderWidth: 1, borderColor: CappColors.border,
  },
  diffChipActive: { borderColor: CappColors.accent, backgroundColor: 'rgba(198,241,53,0.1)' },
  diffChipText: { color: CappColors.textSecondary, fontSize: 12, fontWeight: '500' },
  diffChipTextActive: { color: CappColors.accent },
  resultRow: { paddingHorizontal: CappSpacing.xl, paddingBottom: CappSpacing.sm },
  resultCount: { color: CappColors.textTertiary, fontSize: 12 },
  list: { paddingHorizontal: CappSpacing.xl, paddingBottom: 110, gap: CappSpacing.sm },
  empty: { alignItems: 'center', paddingTop: 60, gap: CappSpacing.md },
  emptyText: { color: CappColors.textSecondary, fontSize: 14 },
});
