import { Link } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '@/components/PrimaryButton';
import TextField from '@/components/TextField';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSecurity } from '@/context/SecurityContext';
import { authErrorMessage } from '@/utils/authErrors';

export default function LoginScreen() {
  const { login, resetPassword } = useAuth();
  const { setUnlocked } = useSecurity();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing information', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      setUnlocked(true);
      await login(email, password);
    } catch (error) {
      Alert.alert('Login failed', authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Forgot password', 'Type your email address first, then tap this link again.');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('Email sent', 'Check your inbox for a link to reset your password.');
    } catch (error) {
      Alert.alert('Error', authErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
            <Text style={styles.tagline}>Milk tea, coffee, tea and pastries</Text>
          </View>

          <View style={styles.form}>
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              secureTextEntry
            />
            <Pressable onPress={handleForgotPassword} style={styles.forgot}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
          </View>

          <PrimaryButton title="Log in" onPress={handleLogin} loading={loading} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>New here? </Text>
            <Link href="/register" style={styles.link}>
              Create account
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: Spacing.lg, gap: Spacing.lg, justifyContent: 'center' },
  header: { alignItems: 'center' },
  logo: { width: 220, height: 220 },
  tagline: { fontSize: 15, color: Colors.textMuted, marginTop: -Spacing.md },
  form: { gap: Spacing.md },
  forgot: { alignSelf: 'flex-end' },
  link: { color: Colors.primary, fontWeight: '700', fontSize: 15 },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: Colors.textMuted, fontSize: 15 },
});
