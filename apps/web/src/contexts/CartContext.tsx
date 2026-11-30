import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '@/types';

interface CartContextValue { items: CartItem[]; count: number; total: number; addItem: (product: Product, quantity?: number) => void; removeItem: (id: string) => void; updateQuantity: (id: string, quantity: number) => void; clear: () => void; }
const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = 'darna_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => { try { const value = localStorage.getItem(CART_KEY); return value ? JSON.parse(value) as CartItem[] : []; } catch { return []; } });
  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(items)); }, [items]);
  const addItem = (product: Product, quantity = 1) => setItems((current) => {
    const exists = current.find((item) => item.product.id === product.id);
    return exists ? current.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) } : item) : [...current, { product, quantity }];
  });
  const removeItem = (id: string) => setItems((current) => current.filter((item) => item.product.id !== id));
  const updateQuantity = (id: string, quantity: number) => setItems((current) => quantity <= 0 ? current.filter((item) => item.product.id !== id) : current.map((item) => item.product.id === id ? { ...item, quantity: Math.min(quantity, item.product.stock) } : item));
  const clear = () => setItems([]);
  const value = useMemo(() => ({ items, count: items.reduce((sum, item) => sum + item.quantity, 0), total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), addItem, removeItem, updateQuantity, clear }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const context = useContext(CartContext); if (!context) throw new Error('useCart must be used inside CartProvider'); return context; }
