import { Ionicons } from '@expo/vector-icons';

export type IconName = keyof typeof Ionicons.glyphMap;

export type Category = 'Milk tea' | 'Coffee' | 'Tea' | 'Pastry';

export type Size = 'M' | 'L';
export type SugarLevel = 0 | 25 | 50 | 75 | 100;
export type IceLevel = 'No ice' | 'Less ice' | 'Normal ice' | 'Hot';

export interface Topping {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number;
  color: string;
  icon: IconName;
  customizable: boolean;
  bestSeller?: boolean;
}

export interface DrinkOptions {
  size: Size;
  sugar: SugarLevel;
  ice: IceLevel;
  toppingIds: string[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  options: DrinkOptions | null;
  unitPrice: number;
  quantity: number;
}

export type PickupTime = 'As soon as possible' | 'In 15 minutes' | 'In 30 minutes';

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  pickupTime: PickupTime;
  createdAt: Date;
}
