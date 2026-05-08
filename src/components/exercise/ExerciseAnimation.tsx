import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getExerciseGifUrl } from '../../services/exerciseMediaService';
import { CappColors, CappSpacing } from '../../theme';

interface Props {
  exerciseId: string;
  height?: number;
}

type LoadState = 'loading' | 'gif' | 'placeholder';

/**
 * Renders an exercise GIF from the open-source ExerciseDB API (cached 7 days).
 * Falls back to a placeholder icon if the network is unavailable.
 */
export default function ExerciseAnimation({ exerciseId, height = 220 }: Props) {
  const [state, setState] = useState<LoadState>('loading');
  const [gifUrl, setGifUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    setGifUrl(null);

    getExerciseGifUrl(exerciseId).then((url) => {
      if (cancelled) return;
      if (url) {
        setGifUrl(url);
        setState('gif');
      } else {
        setState('placeholder');
      }
    });

    return () => { cancelled = true; };
  }, [exerciseId]);

  if (state === 'loading') {
    return (
      <View style={[styles.container, { height }]}>
        <ActivityIndicator color={CappColors.accent} />
      </View>
    );
  }

  if (state === 'gif' && gifUrl) {
    return (
      <View style={[styles.container, { height }]}>
        <Image
          source={{ uri: gifUrl }}
          style={styles.gif}
          contentFit="contain"
          // expo-image caches GIFs to disk automatically
          cachePolicy="disk"
          // Show the first frame while loading
          placeholder={null}
          transition={300}
        />
        <View style={styles.badge}>
          <Ionicons name="play-circle" size={12} color={CappColors.accent} />
          <Text style={styles.badgeText}>Demo</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.placeholder, { height }]}>
      <Ionicons name="barbell-outline" size={48} color={CappColors.border} />
      <Text style={styles.placeholderText}>Exercise animation</Text>
      <Text style={styles.placeholderSub}>Demo unavailable — check your connection</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: CappColors.surface,
    borderRadius: CappSpacing.cornerLarge,
    borderWidth: 1,
    borderColor: CappColors.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gif: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: CappSpacing.sm,
    right: CappSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: CappSpacing.sm,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { color: CappColors.accent, fontSize: 10, fontWeight: '700' },
  placeholder: { gap: CappSpacing.sm },
  placeholderText: { color: CappColors.textSecondary, fontSize: 14, fontWeight: '500' },
  placeholderSub: { color: CappColors.textTertiary, fontSize: 11, textAlign: 'center', paddingHorizontal: CappSpacing.xl },
});
