import { StyleSheet, Text, View } from 'react-native';
import { CappColors, CappSpacing } from '../theme';

type Props = {
  title: string;
  subtitle: string;
};

export default function ScreenPlaceholder({ title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CappColors.background,
    padding: CappSpacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    gap: CappSpacing.sm,
  },
  title: {
    color: CappColors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: CappColors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 320,
  },
});
