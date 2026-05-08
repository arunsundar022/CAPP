import { Component, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CappColors, CappSpacing } from '../theme';

interface Props { children: ReactNode; fallbackLabel?: string; }
interface State { hasError: boolean; errorMessage: string; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.props.fallbackLabel ?? 'This screen encountered an error.'}</Text>
          <Pressable style={styles.btn} onPress={() => this.setState({ hasError: false, errorMessage: '' })}>
            <Text style={styles.btnText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: CappColors.background,
    alignItems: 'center', justifyContent: 'center',
    padding: CappSpacing.xl, gap: CappSpacing.lg,
  },
  title: { color: CappColors.textPrimary, fontSize: 18, fontWeight: '700' },
  message: { color: CappColors.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  btn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.md, paddingHorizontal: CappSpacing.xxl,
  },
  btnText: { color: CappColors.textOnAccent, fontWeight: '700' },
});
