import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import PrimaryButton from '@/components/PrimaryButton';
import { STORAGE_KEYS, STORE } from '@/constants/store';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useSecurity } from '@/context/SecurityContext';
import { canUseBiometric, unlockWithBiometric } from '@/services/biometric';
import { IconName } from '@/types';

function Row({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}>
      <Ionicons name={icon} size={20} color={Colors.primary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { user, name, logout } = useAuth();
  const { favoriteIds } = useFavorites();
  const { faceIdEnabled, setFaceIdEnabled } = useSecurity();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    AsyncStorage.getItem(STORAGE_KEYS.avatar(user.uid)).then(setAvatarUri);
  }, [user]);

  const saveAvatar = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !user) return;
    const uri = result.assets[0].uri;
    setAvatarUri(uri);
    await AsyncStorage.setItem(STORAGE_KEYS.avatar(user.uid), uri);
  };

  const takePhoto = async () => {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      Alert.alert('No permission', 'Allow camera access in Settings to take a photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    saveAvatar(result);
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    saveAvatar(result);
  };

  const changeAvatar = () => {
    Alert.alert('Profile photo', 'Choose a new photo', [
      { text: 'Take photo', onPress: takePhoto },
      { text: 'Choose from library', onPress: pickPhoto },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const toggleFaceId = async (value: boolean) => {
    if (!value) {
      setFaceIdEnabled(false);
      return;
    }
    if (!(await canUseBiometric())) {
      Alert.alert('Not available', 'Face ID or fingerprint is not set up on this device.');
      return;
    }
    if (await unlockWithBiometric()) setFaceIdEnabled(true);
  };

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Not supported', 'This action is not available on this device.');
    }
  };

  const confirmLogout = () => {
    Alert.alert('Log out', 'Do you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={changeAvatar} accessibilityLabel="Change profile photo">
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarEmpty]}>
              <Ionicons name="person" size={36} color={Colors.primary} />
            </View>
          )}
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color="#FFFFFF" />
          </View>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.name}>{name || 'MJtea friend'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.email}>{favoriteIds.length} favourite products</Text>
        </View>
      </View>

      <View style={styles.group}>
        <View style={styles.row}>
          <Ionicons name="scan-outline" size={20} color={Colors.primary} />
          <Text style={styles.rowLabel}>Unlock with Face ID</Text>
          <Switch
            value={faceIdEnabled}
            onValueChange={toggleFaceId}
            trackColor={{ true: Colors.primary }}
          />
        </View>
      </View>

      <View style={styles.group}>
        <Row icon="map-outline" label="Find the store" onPress={() => router.push('/store-map')} />
        <Row
          icon="information-circle-outline"
          label="About us"
          onPress={() => router.push('/about')}
        />
        <Row icon="call-outline" label="Call us" onPress={() => openLink(`tel:${STORE.phone}`)} />
        <Row
          icon="mail-outline"
          label="Email us"
          onPress={() => openLink(`mailto:${STORE.email}?subject=MJtea app`)}
        />
      </View>

      <PrimaryButton title="Log out" variant="danger" onPress={confirmLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.md, gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarEmpty: { backgroundColor: Colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 22, fontWeight: '700', color: Colors.text },
  email: { fontSize: 14, color: Colors.textMuted },
  group: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 54,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLabel: { flex: 1, fontSize: 15, color: Colors.text },
});
