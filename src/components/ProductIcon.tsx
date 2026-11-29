import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { Product } from '@/types';

interface Props {
  product: Product;
  size: number;
}

export default function ProductIcon({ product, size }: Props) {
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderRadius: size * 0.2, backgroundColor: product.color },
      ]}>
      <Ionicons name={product.icon} size={size * 0.42} color={Colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
