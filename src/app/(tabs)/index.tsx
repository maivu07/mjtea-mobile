import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductIcon from '@/components/ProductIcon';
import { STORE } from '@/constants/store';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { PRODUCTS } from '@/data/menu';
import { getUserOrders } from '@/services/orderService';
import { getWeather, suggestDrink, Weather } from '@/services/weatherService';
import { formatPrice, pointsFor } from '@/utils/price';

const POINTS_FOR_FREE_DRINK = 50;

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const { user, name } = useAuth();
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [points, setPoints] = useState(0);

  useEffect(() => {
    const loadWeather = async () => {
      try {
        let latitude = STORE.latitude;
        let longitude = STORE.longitude;
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        }
        setWeather(await getWeather(latitude, longitude));
      } catch (error) {
        console.log('Weather error', error);
      } finally {
        setWeatherLoading(false);
      }
    };
    loadWeather();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUserOrders(user.uid)
        .then((orders) => setPoints(orders.reduce((sum, o) => sum + pointsFor(o.total), 0)))
        .catch((error) => console.log('Points error', error));
    }, [user])
  );

  const suggestion = suggestDrink(weather);
  const bestSellers = PRODUCTS.filter((p) => p.bestSeller);
  const progress = (points % POINTS_FOR_FREE_DRINK) / POINTS_FOR_FREE_DRINK;
  const pointsLeft = POINTS_FOR_FREE_DRINK - (points % POINTS_FOR_FREE_DRINK);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image source={require('@/assets/images/logo-brown.png')} style={styles.logo} />
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{name || 'MJtea friend'}</Text>
          </View>
        </View>

        <View style={styles.weatherCard}>
          {weatherLoading ? (
            <ActivityIndicator color={Colors.background} />
          ) : (
            <>
              <View style={styles.weatherRow}>
                <Ionicons name="partly-sunny-outline" size={18} color="#E6DACB" />
                <Text style={styles.weatherText}>
                  {weather
                    ? `${weather.city} · ${weather.temperature}°C · ${weather.description}`
                    : 'Weather not available'}
                </Text>
              </View>
              <Text style={styles.suggestion}>{suggestion.text}</Text>
              <Pressable
                style={styles.orderButton}
                onPress={() =>
                  router.push({ pathname: '/product/[id]', params: { id: suggestion.productId } })
                }>
                <Text style={styles.orderButtonText}>Order now</Text>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.pointsCard}>
          <View style={styles.pointsRow}>
            <Text style={styles.pointsTitle}>MJ Points</Text>
            <Text style={styles.pointsValue}>{points}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.pointsHint}>
            {pointsLeft} more points for a free drink. You get 1 point for every euro.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Best sellers</Text>
          <Pressable onPress={() => router.push('/menu')}>
            <Text style={styles.link}>See menu</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {bestSellers.map((product) => (
            <Pressable
              key={product.id}
              style={styles.bestSeller}
              onPress={() =>
                router.push({ pathname: '/product/[id]', params: { id: product.id } })
              }>
              <ProductIcon product={product} size={120} />
              <Text style={styles.bestSellerName}>{product.name}</Text>
              <Text style={styles.bestSellerPrice}>{formatPrice(product.price)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.md, gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  logo: { width: 52, height: 52, borderRadius: 14 },
  greeting: { fontSize: 14, color: Colors.textMuted },
  name: { fontSize: 24, fontWeight: '700', color: Colors.text },
  weatherCard: {
    padding: 18,
    borderRadius: Radius.lg,
    backgroundColor: Colors.text,
    gap: 10,
    minHeight: 130,
    justifyContent: 'center',
  },
  weatherRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  weatherText: { fontSize: 13, color: '#E6DACB', textTransform: 'capitalize' },
  suggestion: { fontSize: 20, fontWeight: '600', color: Colors.background, lineHeight: 26 },
  orderButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
  },
  orderButtonText: { fontSize: 14, fontWeight: '700', color: Colors.text },
  pointsCard: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  pointsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  pointsTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  pointsValue: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: Colors.accentSoft },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  pointsHint: { fontSize: 13, color: Colors.textMuted },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  link: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  row: { gap: 12 },
  bestSeller: { width: 120, gap: 6 },
  bestSellerName: { fontSize: 14, fontWeight: '700', color: Colors.text },
  bestSellerPrice: { fontSize: 13, color: Colors.textMuted },
});
