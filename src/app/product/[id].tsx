import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Chip from '@/components/Chip';
import PrimaryButton from '@/components/PrimaryButton';
import ProductIcon from '@/components/ProductIcon';
import QuantityStepper from '@/components/QuantityStepper';
import { Colors, Spacing } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { getProduct, LARGE_SIZE_EXTRA, TOPPINGS } from '@/data/menu';
import { DrinkOptions, IceLevel, Size, SugarLevel } from '@/types';
import { calcUnitPrice, formatPrice } from '@/utils/price';

const SIZES: Size[] = ['M', 'L'];
const SUGAR_LEVELS: SugarLevel[] = [0, 25, 50, 75, 100];
const ICE_LEVELS: IceLevel[] = ['No ice', 'Less ice', 'Normal ice', 'Hot'];

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id);
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [size, setSize] = useState<Size>('M');
  const [sugar, setSugar] = useState<SugarLevel>(50);
  const [ice, setIce] = useState<IceLevel>('Normal ice');
  const [toppingIds, setToppingIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.description}>Product not found.</Text>
      </View>
    );
  }

  const options: DrinkOptions | null = product.customizable
    ? { size, sugar, ice, toppingIds }
    : null;
  const total = calcUnitPrice(product, options) * quantity;
  const favorite = isFavorite(product.id);

  const toggleTopping = (toppingId: string) => {
    setToppingIds((current) =>
      current.includes(toppingId)
        ? current.filter((t) => t !== toppingId)
        : [...current, toppingId]
    );
  };

  const handleAdd = () => {
    addItem(product, options, quantity);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityLabel={favorite ? 'Remove from favourites' : 'Add to favourites'}
              onPress={() => toggleFavorite(product.id)}
              hitSlop={8}>
              <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={24} color={Colors.primary} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <ProductIcon product={product} size={180} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.description}>{product.description}</Text>
          <Text style={styles.basePrice}>{formatPrice(product.price)}</Text>
        </View>

        {product.customizable && (
          <>
            <Text style={styles.label}>Size</Text>
            <View style={styles.chips}>
              {SIZES.map((item) => (
                <Chip
                  key={item}
                  label={item === 'L' ? `L (+${formatPrice(LARGE_SIZE_EXTRA)})` : 'M'}
                  selected={size === item}
                  onPress={() => setSize(item)}
                />
              ))}
            </View>

            <Text style={styles.label}>Sugar</Text>
            <View style={styles.chips}>
              {SUGAR_LEVELS.map((item) => (
                <Chip
                  key={item}
                  label={`${item}%`}
                  selected={sugar === item}
                  onPress={() => setSugar(item)}
                />
              ))}
            </View>

            <Text style={styles.label}>Ice</Text>
            <View style={styles.chips}>
              {ICE_LEVELS.map((item) => (
                <Chip key={item} label={item} selected={ice === item} onPress={() => setIce(item)} />
              ))}
            </View>

            <Text style={styles.label}>Toppings</Text>
            <View style={styles.toppings}>
              {TOPPINGS.map((topping) => {
                const checked = toppingIds.includes(topping.id);
                return (
                  <Pressable
                    key={topping.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => toggleTopping(topping.id)}
                    style={styles.toppingRow}>
                    <Ionicons
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={Colors.primary}
                    />
                    <Text style={styles.toppingName}>{topping.name}</Text>
                    <Text style={styles.toppingPrice}>+{formatPrice(topping.price)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <QuantityStepper value={quantity} onChange={setQuantity} min={1} />
        <PrimaryButton
          title={`Add to cart · ${formatPrice(total)}`}
          onPress={handleAdd}
          style={styles.addButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', paddingVertical: Spacing.sm },
  titleBlock: { gap: 4, marginBottom: Spacing.sm },
  name: { fontSize: 26, fontWeight: '700', color: Colors.text },
  description: { fontSize: 15, color: Colors.textMuted },
  basePrice: { fontSize: 17, fontWeight: '700', color: Colors.primary },
  label: { fontSize: 16, fontWeight: '700', color: Colors.text, marginTop: Spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  toppings: { gap: 2 },
  toppingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 44 },
  toppingName: { flex: 1, fontSize: 15, color: Colors.text },
  toppingPrice: { fontSize: 14, color: Colors.textMuted },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  addButton: { flex: 1 },
});
