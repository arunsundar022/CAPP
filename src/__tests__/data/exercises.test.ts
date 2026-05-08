import {
  RICH_EXERCISES,
  getRichExerciseById,
  getExercisesByCategory,
  getExercisesByEquipment,
  getExercisesByDifficulty,
  searchExercises,
  getProgressions,
  getRegressions,
} from '../../data/exercises';

describe('exercise database integrity', () => {
  it('loads at least 60 exercises', () => {
    expect(RICH_EXERCISES.length).toBeGreaterThanOrEqual(60);
  });

  it('every exercise has required fields', () => {
    RICH_EXERCISES.forEach((ex) => {
      expect(ex.id).toBeTruthy();
      expect(ex.name).toBeTruthy();
      expect(['pull', 'push', 'core', 'legs']).toContain(ex.category);
      expect(['reps', 'time', 'hold']).toContain(ex.trackingType);
      expect(ex.difficulty).toBeGreaterThanOrEqual(1);
      expect(ex.difficulty).toBeLessThanOrEqual(5);
      expect(Array.isArray(ex.musclesPrimary)).toBe(true);
      expect(Array.isArray(ex.instructions)).toBe(true);
      expect(ex.instructions.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('has no duplicate exercise IDs', () => {
    const ids = RICH_EXERCISES.map((e) => e.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('all progressionTo/regressionFrom references point to valid IDs', () => {
    const allIds = new Set(RICH_EXERCISES.map((e) => e.id));
    RICH_EXERCISES.forEach((ex) => {
      ex.progressionTo?.forEach((id) => {
        expect(allIds.has(id)).toBe(true);
      });
      ex.regressionFrom?.forEach((id) => {
        expect(allIds.has(id)).toBe(true);
      });
    });
  });
});

describe('getRichExerciseById', () => {
  it('returns the correct exercise by id', () => {
    const ex = getRichExerciseById('pullup_strict');
    expect(ex).toBeDefined();
    expect(ex?.name).toBe('Strict Pull-up');
    expect(ex?.category).toBe('pull');
  });

  it('returns undefined for unknown id', () => {
    expect(getRichExerciseById('does_not_exist')).toBeUndefined();
  });
});

describe('getExercisesByCategory', () => {
  it('returns only pull exercises', () => {
    const pulls = getExercisesByCategory('pull');
    expect(pulls.length).toBeGreaterThan(0);
    pulls.forEach((e) => expect(e.category).toBe('pull'));
  });

  it('returns exercises in all 4 categories', () => {
    (['pull', 'push', 'core', 'legs'] as const).forEach((cat) => {
      expect(getExercisesByCategory(cat).length).toBeGreaterThan(0);
    });
  });

  it('pull + push + core + legs counts sum to total', () => {
    const total = (['pull', 'push', 'core', 'legs'] as const)
      .reduce((sum, cat) => sum + getExercisesByCategory(cat).length, 0);
    expect(total).toBe(RICH_EXERCISES.length);
  });
});

describe('getExercisesByEquipment', () => {
  it('bodyweight-only returns exercises that require no equipment', () => {
    const bw = getExercisesByEquipment(['none']);
    bw.forEach((e) => {
      expect(e.equipment.some((eq) => eq === 'none')).toBe(true);
    });
  });

  it('pull-up bar unlocks pull exercises not available bodyweight-only', () => {
    const bw = getExercisesByEquipment(['none']);
    const withBar = getExercisesByEquipment(['none', 'pull_up_bar']);
    expect(withBar.length).toBeGreaterThan(bw.length);
  });

  it('all equipment returns all (or most) exercises', () => {
    const all = getExercisesByEquipment(['none', 'pull_up_bar', 'parallel_bars', 'gymnastic_rings', 'resistance_bands']);
    expect(all.length).toBeGreaterThanOrEqual(RICH_EXERCISES.length * 0.9);
  });
});

describe('getExercisesByDifficulty', () => {
  it('difficulty 1-2 returns only beginner exercises', () => {
    const easy = getExercisesByDifficulty(1, 2);
    easy.forEach((e) => {
      expect(e.difficulty).toBeGreaterThanOrEqual(1);
      expect(e.difficulty).toBeLessThanOrEqual(2);
    });
  });

  it('difficulty 1-5 returns all exercises', () => {
    expect(getExercisesByDifficulty(1, 5).length).toBe(RICH_EXERCISES.length);
  });
});

describe('searchExercises', () => {
  it('finds exercises by name substring', () => {
    const results = searchExercises('pull-up');
    expect(results.some((e) => e.name.toLowerCase().includes('pull-up'))).toBe(true);
  });

  it('finds exercises by muscle group', () => {
    const results = searchExercises('biceps');
    expect(results.some((e) => e.musclesPrimary.includes('biceps'))).toBe(true);
  });

  it('returns empty array for non-matching query', () => {
    expect(searchExercises('xyznotanexercise123')).toEqual([]);
  });

  it('is case-insensitive', () => {
    const lower = searchExercises('plank');
    const upper = searchExercises('PLANK');
    expect(lower.length).toBe(upper.length);
  });
});

describe('getProgressions / getRegressions', () => {
  it('returns next harder exercises for a given id', () => {
    const progressions = getProgressions('pullup_negative');
    expect(progressions.length).toBeGreaterThan(0);
    expect(progressions.some((e) => e.id === 'pullup_strict')).toBe(true);
  });

  it('returns easier regressions for a given id', () => {
    const regressions = getRegressions('pullup_strict');
    expect(regressions.length).toBeGreaterThan(0);
    expect(regressions.some((e) => e.id === 'pullup_negative')).toBe(true);
  });

  it('returns empty array for exercise with no progressions', () => {
    const progressions = getProgressions('muscle_up');
    expect(progressions).toEqual([]);
  });

  it('returns empty arrays for unknown id', () => {
    expect(getProgressions('unknown')).toEqual([]);
    expect(getRegressions('unknown')).toEqual([]);
  });
});
