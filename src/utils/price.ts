import { LARGE_SIZE_EXTRA, TOPPINGS } from '@/data/menu';
import { CartItem, DrinkOptions, Product } from '@/types';

export function calcUnitPrice(product: Product, options: DrinkOptions | null): number {
  if (!options) return product.price;
  const sizeExtra = options.size === 'L' ? LARGE_SIZE_EXTRA : 0;
  const toppingsExtra = options.toppingIds.reduce((sum, id) => {
    const topping = TOPPINGS.find((t) => t.id === id);
    return sum + (topping ? topping.price : 0);
  }, 0);
  return round(product.price + sizeExtra + toppingsExtra);
}

export function cartTotal(items: CartItem[]): number {
  return round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
}

export function describeOptions(options: DrinkOptions | null): string {
  if (!options) return '';
  const toppings = options.toppingIds
    .map((id) => TOPPINGS.find((t) => t.id === id)?.name)
    .filter(Boolean)
    .join(', ');
  const parts = [`Size ${options.size}`, `${options.sugar}% sugar`, options.ice];
  if (toppings) parts.push(toppings);
  return parts.join(' · ');
}

export function formatPrice(value: number): string {
  return `€${value.toFixed(2)}`;
}

export function pointsFor(total: number): number {
  return Math.floor(total);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
