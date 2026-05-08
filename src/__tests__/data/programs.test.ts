import { ALL_PROGRAMS, getProgramById } from '../../data/programs';

describe('program library integrity', () => {
  it('has at least 10 programs', () => {
    expect(ALL_PROGRAMS.length).toBeGreaterThanOrEqual(10);
  });

  it('every program has required fields', () => {
    ALL_PROGRAMS.forEach((p) => {
      expect(p.id).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.durationWeeks).toBeGreaterThan(0);
      expect(p.sessionsPerWeek).toBeGreaterThan(0);
      expect(Array.isArray(p.weeks)).toBe(true);
      expect(p.weeks.length).toBe(p.durationWeeks);
    });
  });

  it('has no duplicate program IDs', () => {
    const ids = ALL_PROGRAMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every week has exactly 7 days', () => {
    ALL_PROGRAMS.forEach((p) => {
      p.weeks.forEach((week) => {
        expect(week.days.length).toBe(7);
      });
    });
  });

  it('each week number is sequential starting from 1', () => {
    ALL_PROGRAMS.forEach((p) => {
      p.weeks.forEach((week, i) => {
        expect(week.weekNumber).toBe(i + 1);
      });
    });
  });

  it('non-rest days always have a templateId', () => {
    ALL_PROGRAMS.forEach((p) => {
      p.weeks.forEach((week) => {
        week.days.forEach((day) => {
          if (!day.isRest) {
            expect(day.templateId).toBeTruthy();
          }
        });
      });
    });
  });

  it('covers all fitness goals', () => {
    const goals = new Set(ALL_PROGRAMS.map((p) => p.goalFocus));
    (['weight_loss', 'muscle', 'strength', 'skill', 'general_fitness'] as const).forEach((g) => {
      expect(goals.has(g)).toBe(true);
    });
  });

  it('covers beginner, intermediate and advanced levels', () => {
    const levels = new Set(ALL_PROGRAMS.map((p) => p.level));
    expect(levels.has('beginner')).toBe(true);
    expect(levels.has('intermediate')).toBe(true);
    expect(levels.has('advanced')).toBe(true);
  });
});

describe('getProgramById', () => {
  it('returns the correct program', () => {
    const p = getProgramById('bw_beginner_fitness');
    expect(p).toBeDefined();
    expect(p?.name).toBeTruthy();
    expect(p?.requiredEquipment).toContain('none');
  });

  it('returns undefined for unknown id', () => {
    expect(getProgramById('nonexistent_program')).toBeUndefined();
  });
});
