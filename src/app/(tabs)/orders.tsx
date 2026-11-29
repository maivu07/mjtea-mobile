import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import Chip from '@/components/Chip';
import PrimaryButton from '@/components/PrimaryButton';
import ProductIcon from '@/components/ProductIcon';
import QuantityStepper from '@/components/QuantityStepper';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { getProduct } from '@/data/menu';
import { getUserOrders, orderStatus, placeOrder } from '@/services/orderService';
import { CartItem, Order, PickupTime } from '@/types';
import { describeOptions, formatPrice, pointsFor } from '@/utils/price';

const PICKUP_TIMES: PickupTime[] = ['As soon as possible', 'In 15 minutes', 'In 30 minutes'];

export default function OrdersScreen() {
  const [tab, setTab] = useState<'cart' | 'history'>('cart');

  return (
    <View style={styles.container}>
      <View style={styles.segment}>
        {(['cart', 'history'] as const).map((item) => (
          <Pressable
            key={item}
            onPress={() => setTab(item)}
            style={[styles.segmentButton, tab === item && styles.segmentActive]}>
            <Text style={[styles.segmentText, tab === item && styles.segmentTextActive]}>
              {item === 'cart' ? 'Cart' : 'History'}
            </Text>
          </Pressable>
        ))}
      </View>
      {tab === 'cart' ? (
        <CartView onOrderPlaced={() => setTab('history')} />
      ) : (
        <HistoryView onReorder={() => setTab('cart')} />
      )}
    </View>
  );
}

function CartRow({ item }: { item: CartItem }) {
  const { updateQuantity } = useCart();
  const product = getProduct(item.productId);

  return (
    <View style={styles.card}>
      {product && <ProductIcon product={product} size={56} />}
      <View style={styles.cardInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        {item.options && <Text style={styles.itemOptions}>{describeOptions(item.options)}</Text>}
        <Text style={styles.itemPrice}>{formatPrice(item.unitPrice * item.quantity)}</Text>
      </View>
      <QuantityStepper
        value={item.quantity}
        onChange={(value) => updateQuantity(item.key, value)}
      />
    </View>
  );
}

function CartView({ onOrderPlaced }: { onOrderPlaced: () => void }) {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const [pickupTime, setPickupTime] = useState<PickupTime>('As soon as possible');
  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async () => {
    if (!user) return;
    setPlacing(true);
    try {
      const orderId = await placeOrder(user.uid, items, total, pickupTime);
      clearCart();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Order placed',
        `Your order #${orderId.slice(0, 6).toUpperCase()} is being prepared. Pick it up at the counter.`
      );
      onOrderPlaced();
    } catch (error) {
      console.log('Order error', error);
      Alert.alert('Could not place order', 'Please check your connection and try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
        <PrimaryButton title="Browse the menu" onPress={() => router.push('/menu')} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.key}
      renderItem={({ item }) => <CartRow item={item} />}
      contentContainerStyle={styles.list}
      ListFooterComponent={
        <View style={styles.summary}>
          <Text style={styles.label}>Pickup time</Text>
          <View style={styles.chips}>
            {PICKUP_TIMES.map((time) => (
              <Chip
                key={time}
                label={time}
                selected={pickupTime === time}
                onPress={() => setPickupTime(time)}
              />
            ))}
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
          <Text style={styles.pointsText}>You will earn {pointsFor(total)} MJ Points.</Text>
          <Text style={styles.pointsText}>Payment at the counter when you pick up.</Text>
          <PrimaryButton
            title={`Place order · ${formatPrice(total)}`}
            onPress={handlePlaceOrder}
            loading={placing}
          />
        </View>
      }
    />
  );
}

function HistoryView({ onReorder }: { onReorder: () => void }) {
  const { user } = useAuth();
  const { addItems } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      setOrders(await getUserOrders(user.uid));
    } catch (error) {
      console.log('History error', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const handleReorder = (order: Order) => {
    addItems(order.items);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onReorder();
  };

  return (
    <FlatList
      data={orders}
      keyExtractor={(order) => order.id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadOrders} />}
      ListEmptyComponent={
        loading ? undefined : <Text style={styles.emptyText}>You have no orders yet.</Text>
      }
      renderItem={({ item: order }) => (
        <View style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <Text style={styles.orderId}>#{order.id.slice(0, 6).toUpperCase()}</Text>
            <Text style={styles.status}>{orderStatus(order)}</Text>
          </View>
          <Text style={styles.itemOptions}>
            {order.createdAt.toLocaleDateString()} {order.createdAt.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            · {order.pickupTime}
          </Text>
          {order.items.map((item) => (
            <Text key={item.key} style={styles.orderLine}>
              {item.quantity} x {item.name}
            </Text>
          ))}
          <View style={styles.orderFooter}>
            <Text style={styles.itemPrice}>{formatPrice(order.total)}</Text>
            <Pressable onPress={() => handleReorder(order)} style={styles.reorderButton}>
              <Text style={styles.reorderText}>Order again</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  segment: {
    flexDirection: 'row',
    margin: Spacing.md,
    padding: 4,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentSoft,
  },
  segmentButton: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: Colors.surface },
  segmentText: { fontSize: 15, color: Colors.textMuted },
  segmentTextActive: { color: Colors.text, fontWeight: '700' },
  list: { gap: 12, paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardInfo: { flex: 1, gap: 2 },
  itemName: { fontSize: 15, fontWeight: '700', color: Colors.text },
  itemOptions: { fontSize: 12, color: Colors.textMuted },
  itemPrice: { fontSize: 15, fontWeight: '700', color: Colors.primary },
  summary: { gap: Spacing.sm, marginTop: Spacing.sm },
  label: { fontSize: 16, fontWeight: '700', color: Colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  totalLabel: { fontSize: 18, fontWeight: '700', color: Colors.text },
  totalValue: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  pointsText: { fontSize: 13, color: Colors.textMuted },
  emptyBox: { flex: 1, justifyContent: 'center', padding: Spacing.lg, gap: Spacing.md },
  emptyText: { textAlign: 'center', fontSize: 15, color: Colors.textMuted, marginTop: Spacing.lg },
  orderCard: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  orderId: { fontSize: 16, fontWeight: '700', color: Colors.text },
  status: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  orderLine: { fontSize: 14, color: Colors.text },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  reorderButton: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    justifyContent: 'center',
  },
  reorderText: { fontSize: 14, fontWeight: '700', color: Colors.primary },
});
