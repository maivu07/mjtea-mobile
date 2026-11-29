import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '@/components/PrimaryButton';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSecurity } from '@/context/SecurityContext';
import { unlockWithBiometric } from '@/services/biometric';

export default function LockScreen() {
  const { name, logout } = useAuth();
  const { setUnlocked } = useSecurity();

  const unlock = async () => {
    const success = await unlockWithBiometric();
    if (success) setUnlocked(true);
  };

  useEffect(() => {
    unlock();
    // Run once when the lock screen opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
        <Text style={styles.title}>Welcome back{name ? `, ${name}` : ''}</Text>
        <Text style={styles.subtitle}>Unlock MJtea with Face ID or your fingerprint.</Text>
      </View>
      <View style={styles.actions}>
        <PrimaryButton title="Unlock" onPress={unlock} />
        <PrimaryButton title="Log out" variant="outline" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  logo: { width: 220, height: 220 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 15, color: Colors.textMuted, textAlign: 'center' },
  actions: { gap: Spacing.sm },
});
