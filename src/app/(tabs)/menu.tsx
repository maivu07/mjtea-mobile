import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import Chip from '@/components/Chip';
import ProductCard from '@/components/ProductCard';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/FavoritesContext';
import { CATEGORIES, PRODUCTS } from '@/data/menu';

const FILTERS = ['All', ...CATEGORIES, 'Favourites'] as const;
type Filter = (typeof FILTERS)[number];

export default function MenuScreen() {
  const { favoriteIds } = useFavorites();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const products = PRODUCTS.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase());
    let matchesFilter = true;
    if (filter === 'Favourites') matchesFilter = favoriteIds.includes(product.id);
    else if (filter !== 'All') matchesFilter = product.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <View style={styles.container}>
      <View style={styles.search}>
        <Ionicons name="search" size={20} color={Colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search drinks and pastries"
          placeholderTextColor={Colors.textMuted}
          style={styles.searchInput}
          clearButtonMode="while-editing"
        />
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}>
          {FILTERS.map((item) => (
            <Chip key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductCard product={item} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.empty}>
            {filter === 'Favourites'
              ? 'No favourites yet. Tap the heart on a product to save it here.'
              : 'No products found.'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text },
  filters: { gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  list: { gap: 12, paddingHorizontal: Spacing.md, paddingBottom: Spacing.lg },
  empty: { textAlign: 'center', color: Colors.textMuted, marginTop: Spacing.xl, fontSize: 15 },
});
