import { EXERCISES, WORKOUT_TEMPLATES, getExerciseById, getTemplateById } from '../../data/workouts';

describe('EXERCISES data', () => {
  it('has at least 4 exercises', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(4);
  });

  it('every exercise has id, name, category, trackingType', () => {
    EXERCISES.forEach((ex) => {
      expect(ex.id).toBeTruthy();
      expect(ex.name).toBeTruthy();
      expect(['pull', 'push', 'core', 'legs']).toContain(ex.category);
      expect(['reps', 'time', 'hold']).toContain(ex.trackingType);
    });
  });
});

describe('WORKOUT_TEMPLATES data', () => {
  it('has at least one template', () => {
    expect(WORKOUT_TEMPLATES.length).toBeGreaterThanOrEqual(1);
  });

  it('upper_body_day template exists and has exercises', () => {
    const template = WORKOUT_TEMPLATES.find((t) => t.id === 'upper_body_day');
    expect(template).toBeDefined();
    expect(template?.exercises.length).toBeGreaterThan(0);
  });

  it('each exercise in template has exerciseId, order, sets', () => {
    WORKOUT_TEMPLATES.forEach((template) => {
      template.exercises.forEach((ex) => {
        expect(ex.exerciseId).toBeTruthy();
        expect(typeof ex.order).toBe('number');
        expect(ex.sets).toBeGreaterThan(0);
      });
    });
  });

  it('exercise orders are unique within each template', () => {
    WORKOUT_TEMPLATES.forEach((template) => {
      const orders = template.exercises.map((e) => e.order);
      const unique = new Set(orders);
      expect(unique.size).toBe(orders.length);
    });
  });
});

describe('getExerciseById', () => {
  it('returns the correct exercise', () => {
    const ex = getExerciseById('pullups');
    expect(ex).toBeDefined();
    expect(ex?.name).toBe('Pull-ups');
  });

  it('returns undefined for unknown id', () => {
    expect(getExerciseById('nonexistent')).toBeUndefined();
  });
});

describe('getTemplateById', () => {
  it('returns upper_body_day template', () => {
    const template = getTemplateById('upper_body_day');
    expect(template).toBeDefined();
    expect(template?.focus).toBe('Upper body');
  });

  it('returns undefined for unknown id', () => {
    expect(getTemplateById('nonexistent')).toBeUndefined();
  });
});
