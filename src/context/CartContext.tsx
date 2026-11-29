import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { STORAGE_KEYS } from '@/constants/store';
import { CartItem, DrinkOptions, Product } from '@/types';
import { calcUnitPrice, cartTotal } from '@/utils/price';

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (product: Product, options: DrinkOptions | null, quantity: number) => void;
  addItems: (newItems: CartItem[]) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function itemKey(productId: string, options: DrinkOptions | null): string {
  if (!options) return productId;
  const toppings = [...options.toppingIds].sort().join('+');
  return `${productId}|${options.size}|${options.sugar}|${options.ice}|${toppings}`;
}

function mergeItem(list: CartItem[], newItem: CartItem): CartItem[] {
  const existing = list.find((item) => item.key === newItem.key);
  if (!existing) return [...list, newItem];
  return list.map((item) =>
    item.key === newItem.key ? { ...item, quantity: item.quantity + newItem.quantity } : item
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.cart)
      .then((saved) => {
        if (saved) setItems(JSON.parse(saved));
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
  }, [items, loaded]);

  const addItem = (product: Product, options: DrinkOptions | null, quantity: number) => {
    const newItem: CartItem = {
      key: itemKey(product.id, options),
      productId: product.id,
      name: product.name,
      options,
      unitPrice: calcUnitPrice(product, options),
      quantity,
    };
    setItems((current) => mergeItem(current, newItem));
  };

  const addItems = (newItems: CartItem[]) => {
    setItems((current) => newItems.reduce((list, item) => mergeItem(list, { ...item }), current));
  };

  const updateQuantity = (key: string, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.key !== key)
        : current.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setItems([]);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartTotal(items);

  return (
    <CartContext.Provider
      value={{ items, count, total, addItem, addItems, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
