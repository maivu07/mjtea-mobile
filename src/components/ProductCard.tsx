import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ProductIcon from '@/components/ProductIcon';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import { Product } from '@/types';
import { formatPrice } from '@/utils/price';

export default function ProductCard({ product }: { product: Product }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(product.id);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>
      <ProductIcon product={product} size={72} />
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
      <Pressable
        accessibilityLabel={favorite ? 'Remove from favourites' : 'Add to favourites'}
        onPress={() => toggleFavorite(product.id)}
        hitSlop={8}
        style={styles.heart}>
        <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={Colors.primary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: 12,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: '700', color: Colors.text },
  description: { fontSize: 13, color: Colors.textMuted },
  price: { fontSize: 15, fontWeight: '700', color: Colors.primary },
  heart: { padding: 6 },
});
