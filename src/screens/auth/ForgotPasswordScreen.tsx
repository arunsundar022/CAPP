import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/types';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Reset Password</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Password reset is not available in offline mode. Since your account is stored locally on this device, you can clear your account data and create a new account.
          </Text>
        </View>
        <Pressable style={styles.btn} onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.btnText}>Create New Account</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { flex: 1, padding: CappSpacing.xl },
  backBtn: { marginBottom: CappSpacing.xl },
  backText: { color: CappColors.textSecondary, fontSize: 14 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: CappSpacing.xl },
  infoBox: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerLarge, padding: CappSpacing.lg, marginBottom: CappSpacing.xl,
  },
  infoText: { color: CappColors.textSecondary, fontSize: 14, lineHeight: 21 },
  btn: {
    backgroundColor: CappColors.accent, borderRadius: CappSpacing.cornerMedium,
    paddingVertical: CappSpacing.lg, alignItems: 'center',
  },
  btnText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 15 },
});
