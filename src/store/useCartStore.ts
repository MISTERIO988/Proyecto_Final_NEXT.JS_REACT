import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  nombre: string;
  precio: number;
  imagen: string | null;
  cantidad: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, cantidad: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (newItem) => {
        set((state) => {
          const existingItem = state.items.find((item) => item.id === newItem.id);
          const validStock = newItem.stock || 999;
          const validCant = newItem.cantidad || 1;
          
          if (existingItem) {
            const sum = (existingItem.cantidad || 1) + validCant;
            const validCantidad = Math.min(sum, existingItem.stock || validStock);
            return {
              items: state.items.map((item) =>
                item.id === newItem.id
                  ? { ...item, cantidad: validCantidad, stock: existingItem.stock || validStock }
                  : item
              ),
            };
          }
          return { items: [...state.items, { ...newItem, cantidad: Math.min(validCant, validStock), stock: validStock }] };
        });
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      updateQuantity: (id, cantidad) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === id) {
              const stockLimit = item.stock || 999;
              return { ...item, cantidad: Math.min(cantidad || 1, stockLimit) };
            }
            return item;
          }),
        }));
      },

      clearCart: () => set({ items: [] }),

      getCartTotal: () => {
        return get().items.reduce((total, item) => total + (item.precio || 0) * (item.cantidad || 1), 0);
      },

      getCartCount: () => {
        return get().items.reduce((count, item) => count + (item.cantidad || 1), 0);
      },
    }),
    {
      name: 'shopping-cart-storage',
    }
  )
);
