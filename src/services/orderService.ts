import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';

import { db } from '@/services/firebase';
import { CartItem, Order, PickupTime } from '@/types';

const ordersRef = collection(db, 'orders');

export async function placeOrder(
  userId: string,
  items: CartItem[],
  total: number,
  pickupTime: PickupTime
): Promise<string> {
  const docRef = await addDoc(ordersRef, {
    userId,
    items,
    total,
    pickupTime,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const snapshot = await getDocs(query(ordersRef, where('userId', '==', userId)));
  const orders = snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
    return {
      id: doc.id,
      userId: data.userId,
      items: data.items,
      total: data.total,
      pickupTime: data.pickupTime,
      createdAt,
    } as Order;
  });
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function orderStatus(order: Order): string {
  const minutes = (Date.now() - order.createdAt.getTime()) / 60000;
  if (minutes < 10) return 'Preparing';
  if (minutes < 60) return 'Ready for pickup';
  return 'Completed';
}
