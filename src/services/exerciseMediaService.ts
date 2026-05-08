import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = 'capp/exercise_media/v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// ExerciseDB API mapping: CAPP exercise ID → ExerciseDB exercise name
// ExerciseDB uses exercise names as the lookup key via their search endpoint
const EXERCISE_NAME_MAP: Record<string, string> = {
  // Pull
  dead_hang:        'dead hang',
  scap_pulls:       'pull up',
  pullup_negative:  'pull up',
  pullup_strict:    'pull-up',
  chinup:           'chin-up',
  chest_to_bar:     'chest to bar pull-up',
  archer_pullup:    'pull up',
  muscle_up:        'muscle up',
  band_assisted_pullup: 'pull-up',
  inverted_row:     'inverted row',
  ring_row:         'inverted row',
  lsit_pullup:      'pull up',
  // Push
  wall_pushup:      'push-up',
  incline_pushup:   'incline push-up',
  pushup_strict:    'push-up',
  pushup_diamond:   'diamond push-up',
  pushup_wide:      'push-up wide',
  archer_pushup:    'push-up',
  pike_pushup:      'pike push-up',
  decline_pushup:   'decline push-up',
  dip_strict:       'dip',
  dip_bench:        'bench dip',
  ring_dip:         'dip',
  handstand_pushup: 'handstand push-up',
  wall_handstand_hold: 'handstand',
  pseudo_planche_pushup: 'push-up',
  // Core
  plank:            'plank',
  side_plank:       'side plank',
  hollow_body_hold: 'hollow body',
  hanging_knee_raise: 'hanging leg raise',
  hanging_leg_raise:  'hanging leg raise',
  tuck_lsit:        'l-sit',
  lsit:             'l-sit',
  dragon_flag:      'dragon flag',
  front_lever_tuck: 'front lever',
  v_up:             'v-up',
  dead_bug:         'dead bug',
  // Legs
  bodyweight_squat: 'squat',
  jump_squat:       'jump squat',
  split_squat:      'split squat',
  bulgarian_split_squat: 'bulgarian split squat',
  step_down:        'single leg squat',
  pistol_squat:     'pistol squat',
  pistol_squat_box: 'pistol squat',
  shrimp_squat:     'single leg squat',
  glute_bridge:     'glute bridge',
  single_leg_glute_bridge: 'glute bridge',
  nordic_curl:      'nordic hamstring curl',
  calf_raise:       'standing calf raise',
  burpee:           'burpee',
  lateral_lunge:    'lateral lunge',
  tuck_jump:        'jump',
};

interface CachedMedia {
  gifUrl: string;
  fetchedAt: number;
}

type MediaCache = Record<string, CachedMedia>;

async function loadCache(): Promise<MediaCache> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveCache(cache: MediaCache): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch { /* ignore */ }
}

/**
 * Returns a GIF URL for an exercise from the open-source ExerciseDB API.
 * Results are cached for 7 days. No API key required.
 */
export async function getExerciseGifUrl(exerciseId: string): Promise<string | null> {
  const cache = await loadCache();
  const cached = cache[exerciseId];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.gifUrl;
  }

  const exerciseName = EXERCISE_NAME_MAP[exerciseId];
  if (!exerciseName) return null;

  try {
    const encoded = encodeURIComponent(exerciseName);
    const res = await fetch(
      `https://oss.exercisedb.dev/api/v1/exercises?name=${encoded}&limit=1`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const gifUrl: string | undefined = data?.data?.[0]?.gifUrl ?? data?.[0]?.gifUrl;
    if (!gifUrl) return null;

    cache[exerciseId] = { gifUrl, fetchedAt: Date.now() };
    await saveCache(cache);
    return gifUrl;
  } catch {
    return null;
  }
}

/** Pre-fetches GIF URLs for a list of exercise IDs (call during rest timer). */
export async function prefetchExerciseMedia(exerciseIds: string[]): Promise<void> {
  await Promise.all(exerciseIds.map((id) => getExerciseGifUrl(id)));
}
