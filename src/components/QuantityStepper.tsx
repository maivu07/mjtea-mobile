import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
}

export default function QuantityStepper({ value, onChange, min = 0 }: Props) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Decrease quantity"
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.button}>
        <Ionicons name="remove" size={18} color={Colors.text} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        accessibilityLabel="Increase quantity"
        onPress={() => onChange(value + 1)}
        style={styles.button}>
        <Ionicons name="add" size={18} color={Colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  button: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 22, textAlign: 'center', fontSize: 16, fontWeight: '700', color: Colors.text },
});
