import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  menu_item_id: string;
  name: string;
  quantity: number;
  hostel_price: number;
  midnight_price: number;
  image_url: string | null;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.menu_item_id === item.menu_item_id
          );
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.menu_item_id === item.menu_item_id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.menu_item_id !== id),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.menu_item_id === id ? { ...i, quantity } : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'kitchen-cart-storage',
    }
  )
);

export const getCartTotal = (items: CartItem[], mode: 'hostel' | 'midnight' | 'closed') => {
  if (mode === 'closed') return 0;
  return items.reduce((total, item) => {
    const price = mode === 'midnight' ? item.midnight_price : item.hostel_price;
    return total + price * item.quantity;
  }, 0);
};
