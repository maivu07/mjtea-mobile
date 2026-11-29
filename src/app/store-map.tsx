import * as Linking from 'expo-linking';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '@/components/PrimaryButton';
import { STORE } from '@/constants/store';
import { Colors, Spacing } from '@/constants/theme';

function distanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function StoreMapScreen() {
  const [distance, setDistance] = useState<number | null>(null);

  useEffect(() => {
    const loadDistance = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const position = await Location.getCurrentPositionAsync({});
      setDistance(
        distanceInKm(
          position.coords.latitude,
          position.coords.longitude,
          STORE.latitude,
          STORE.longitude
        )
      );
    };
    loadDistance().catch((error) => console.log('Location error', error));
  }, []);

  const openDirections = () => {
    const destination = `${STORE.latitude},${STORE.longitude}`;
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${destination}`
        : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <MapView
        style={styles.map}
        showsUserLocation
        initialRegion={{
          latitude: STORE.latitude,
          longitude: STORE.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}>
        <Marker
          coordinate={{ latitude: STORE.latitude, longitude: STORE.longitude }}
          title={STORE.name}
          description={STORE.address}
        />
      </MapView>
      <View style={styles.info}>
        <Text style={styles.name}>{STORE.name}</Text>
        <Text style={styles.text}>{STORE.address}</Text>
        <Text style={styles.text}>{STORE.openingHours}</Text>
        {distance !== null && (
          <Text style={styles.distance}>{distance.toFixed(1)} km from you</Text>
        )}
        <PrimaryButton title="Get directions" onPress={openDirections} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  map: { flex: 1 },
  info: { padding: Spacing.md, gap: 6 },
  name: { fontSize: 20, fontWeight: '700', color: Colors.text },
  text: { fontSize: 14, color: Colors.textMuted },
  distance: { fontSize: 15, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.sm },
});
