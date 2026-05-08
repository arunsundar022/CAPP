import { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';
import { CappColors, CappSpacing } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export default function SignUpScreen({ navigation }: Props) {
  const { signUpLocal } = useAuth();
  const google = useGoogleAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setError('');
    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (!email.includes('@')) { setError('Enter a valid email address.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    await signUpLocal(email.trim().toLowerCase(), password, name.trim());
    setLoading(false);
  };

  const anyError = error || (google.status === 'error' ? google.errorMessage : '');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={CappColors.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.sub}>Start your calisthenics journey.</Text>

          {/* Social sign-up */}
          <View style={styles.socialRow}>
            <Pressable
              style={[styles.socialBtn, google.isLoading && styles.btnDisabled]}
              onPress={google.signIn}
              disabled={google.isLoading || loading}
            >
              {google.isLoading
                ? <ActivityIndicator color={CappColors.textPrimary} size="small" />
                : <Ionicons name="logo-google" size={18} color="#4285F4" />
              }
              <Text style={styles.socialBtnText}>Google</Text>
            </Pressable>

            {Platform.OS === 'ios' && (
              <Pressable style={styles.socialBtn}>
                <Ionicons name="logo-apple" size={18} color={CappColors.textPrimary} />
                <Text style={styles.socialBtnText}>Apple</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or use email</Text>
            <View style={styles.dividerLine} />
          </View>

          {anyError ? (
            <Pressable style={styles.errorBox} onPress={() => { setError(''); google.resetError(); }}>
              <Text style={styles.errorText}>{anyError}</Text>
            </Pressable>
          ) : null}

          <Text style={styles.label}>Your name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Alex"
            placeholderTextColor="#444"
            autoCapitalize="words"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@email.com"
            placeholderTextColor="#444"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 8 characters"
            placeholderTextColor="#444"
            secureTextEntry
          />

          <Pressable
            style={[styles.btnPrimary, (loading || google.isLoading) && styles.btnDisabled]}
            onPress={handleSignUp}
            disabled={loading || google.isLoading}
          >
            <Text style={styles.btnPrimaryText}>
              {loading ? 'Creating account…' : 'Create Account'}
            </Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate('SignIn')} style={styles.switchBtn}>
            <Text style={styles.switchText}>
              Already have an account? <Text style={styles.switchLink}>Sign in</Text>
            </Text>
          </Pressable>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CappColors.background },
  content: { padding: CappSpacing.xl, paddingBottom: 40 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: CappSpacing.sm, marginBottom: CappSpacing.xl },
  backText: { color: CappColors.textSecondary, fontSize: 14 },
  title: { color: CappColors.textPrimary, fontSize: 28, fontWeight: '700' },
  sub: { color: CappColors.textSecondary, marginTop: CappSpacing.xs, marginBottom: CappSpacing.xl },
  socialRow: { flexDirection: 'row', gap: CappSpacing.sm },
  socialBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: CappSpacing.sm, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.md + 2,
    backgroundColor: CappColors.surface,
  },
  btnDisabled: { opacity: 0.6 },
  socialBtnText: { color: CappColors.textPrimary, fontWeight: '600', fontSize: 14 },
  divider: {
    flexDirection: 'row', alignItems: 'center',
    gap: CappSpacing.md, marginVertical: CappSpacing.xl,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: CappColors.border },
  dividerText: { color: CappColors.textTertiary, fontSize: 12 },
  errorBox: {
    backgroundColor: 'rgba(255,95,95,0.1)', borderRadius: CappSpacing.cornerSmall,
    padding: CappSpacing.md, marginBottom: CappSpacing.md,
    borderWidth: 1, borderColor: 'rgba(255,95,95,0.3)',
  },
  errorText: { color: CappColors.negative, fontSize: 13 },
  label: {
    color: CappColors.textSecondary, fontSize: 12, fontWeight: '600',
    marginBottom: CappSpacing.xs, marginTop: CappSpacing.md,
  },
  input: {
    backgroundColor: CappColors.surface, borderWidth: 1, borderColor: CappColors.border,
    borderRadius: CappSpacing.cornerMedium, padding: CappSpacing.md,
    color: CappColors.textPrimary, fontSize: 16,
  },
  btnPrimary: {
    marginTop: CappSpacing.xl, backgroundColor: CappColors.accent,
    borderRadius: CappSpacing.cornerMedium, paddingVertical: CappSpacing.lg, alignItems: 'center',
  },
  btnPrimaryText: { color: CappColors.textOnAccent, fontWeight: '700', fontSize: 16 },
  switchBtn: { alignItems: 'center', marginTop: CappSpacing.xl },
  switchText: { color: CappColors.textSecondary, fontSize: 13 },
  switchLink: { color: CappColors.accent, fontWeight: '600' },
});
