import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: Props) {
  const { continueAsGuest } = useAuth();
  const { top, bottom } = useSafeAreaInsets();

  return (
    // No SafeAreaView — LinearGradient fills the entire screen edge-to-edge.
    // Safe area insets are applied manually so the gradient reaches the bottom.
    <LinearGradient
      colors={['#0A0A0A', '#0F1A06']}
      style={styles.bg}
    >
      {/* Hero — pushes down from the status bar */}
      <View style={[styles.hero, { paddingTop: top }]}>
        <View style={styles.logoMark}>
          <Text style={styles.logoText}>C</Text>
        </View>
        <Text style={styles.appName}>CAPP</Text>
        <Text style={styles.tagline}>Your personal calisthenics coach</Text>
      </View>

      {/* Actions — padding accounts for home indicator on iPhone 15 */}
      <View style={[styles.actions, { paddingBottom: bottom + CappSpacing.xl }]}>
        <Pressable style={styles.btnPrimary} onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.btnPrimaryText}>Create Account</Text>
        </Pressable>

        <Pressable style={styles.btnSecondary} onPress={() => navigation.navigate('SignIn')}>
          <Text style={styles.btnSecondaryText}>Sign In</Text>
        </Pressable>

        <Pressable onPress={continueAsGuest} style={styles.guestBtn}>
          <Text style={styles.guestText}>Continue as Guest</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, paddingHorizontal: CappSpacing.xl },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: CappSpacing.md },
  logoMark: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: CappColors.accent, alignItems: 'center', justifyContent: 'center',
  },
  logoText: { color: CappColors.textOnAccent, fontSize: 40, fontWeight: '900' },
  appName: { color: CappColors.textPrimary, fontSize: 36, fontWeight: '800', letterSpacing: 4 },
  tagline: { color: CappColors.textSecondary, fontSize: 15 },
  actions: { gap: CappSpacing.sm },
  btnPrimary: {
    backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg,
    alignItems: 'center',
  },
  btnPrimaryText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 16 },
  btnSecondary: {
    borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg,
    alignItems: 'center',
    backgroundColor: CappColors.surface,
  },
  btnSecondaryText: { color: CappColors.textPrimary, fontWeight: '600', fontSize: 16 },
  guestBtn: { alignItems: 'center', paddingVertical: CappSpacing.lg },
  guestText: { color: CappColors.textSecondary, fontSize: 14 },
});
