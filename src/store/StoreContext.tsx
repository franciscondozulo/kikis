import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem, Order } from '@/types';
import { useAuth } from '@/lib/auth';
import { ApiError } from '@/lib/api';
import { cartToLines, deleteCart, deleteFavorite, fetchCart, fetchFavorites, mergeCart, mergeFavorites, putCartItem, putFavorite, MAX_PER_LINE } from '@/lib/shop-api';
import { fetchOrders } from '@/lib/orders-api';
import { products as demoProducts } from '@/data/catalog';

export interface Toast { id: number; message: string; tone: 'success' | 'info' | 'error'; }
interface StoreContextValue {
  cart: CartItem[]; wishlist: string[]; orders: Order[]; toasts: Toast[]; ready: boolean;
  addToCart: (productId: string, quantity?: number, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void; cartCount: number; cartSubtotal: number;
  toggleWishlist: (productId: string) => void; isWishlisted: (productId: string) => boolean;
  placeOrder: () => Order | null; notify: (message: string, tone?: Toast['tone']) => void; dismissToast: (id: number) => void;
}
const StoreContext = createContext<StoreContextValue | null>(null);
function read<T>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
let toastId = 0;
export function StoreProvider({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const [cart, setCart] = useState<CartItem[]>(() => read('kikis:cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => read('kikis:wishlist', []));
  const [orders, setOrders] = useState<Order[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  const synced = useRef(false);
  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => { const id = ++toastId; setToasts((items) => [...items, { id, message, tone }]); window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3200); }, []);

  useEffect(() => {
    if (status === 'loading' || synced.current) return;
    synced.current = true;
    const localCart = read<CartItem[]>('kikis:cart', []); const localWishlist = read<string[]>('kikis:wishlist', []);
    if (status === 'guest') { setCart(localCart); setWishlist(localWishlist); setReady(true); return; }
    setReady(false);
    void Promise.allSettled([localCart.length ? mergeCart(localCart) : fetchCart(), localWishlist.length ? mergeFavorites(localWishlist) : fetchFavorites(), fetchOrders()]).then(([cartResult, wishlistResult, orderResult]) => {
      if (cartResult.status === 'fulfilled') { setCart('items' in cartResult.value ? cartToLines(cartResult.value) : cartResult.value); localStorage.removeItem('kikis:cart'); } else setCart(localCart);
      if (wishlistResult.status === 'fulfilled') { setWishlist(wishlistResult.value); localStorage.removeItem('kikis:wishlist'); } else setWishlist(localWishlist);
      if (orderResult.status === 'fulfilled') setOrders(orderResult.value.data);
      setReady(true);
    });
  }, [status]);
  useEffect(() => { if (ready && status === 'guest') { localStorage.setItem('kikis:cart', JSON.stringify(cart)); localStorage.setItem('kikis:wishlist', JSON.stringify(wishlist)); } }, [cart, wishlist, ready, status]);

  const addToCart = useCallback((productId: string, quantity = 1, variant?: string) => { setCart((items) => { const index = items.findIndex((item) => item.productId === productId && item.variant === variant); if (index < 0) return [...items, { productId, quantity: Math.min(MAX_PER_LINE, quantity), variant }]; const next = [...items]; next[index] = { ...next[index], quantity: Math.min(MAX_PER_LINE, next[index].quantity + quantity) }; return next; }); if (status === 'authenticated') void putCartItem(productId, quantity).catch(() => notify('Não foi possível atualizar a sacola na conta.', 'error')); notify('Produto adicionado à sacola'); }, [notify, status]);
  const updateQuantity = useCallback((productId: string, quantity: number, variant?: string) => { const next = Math.max(0, Math.min(MAX_PER_LINE, quantity)); setCart((items) => next === 0 ? items.filter((item) => !(item.productId === productId && item.variant === variant)) : items.map((item) => item.productId === productId && item.variant === variant ? { ...item, quantity: next } : item)); if (status === 'authenticated') void putCartItem(productId, next).catch(() => notify('Não foi possível atualizar a sacola.', 'error')); }, [notify, status]);
  const removeFromCart = useCallback((productId: string, variant?: string) => updateQuantity(productId, 0, variant), [updateQuantity]);
  const clearCart = useCallback(() => { setCart([]); if (status === 'authenticated') void deleteCart(); }, [status]);
  const toggleWishlist = useCallback((productId: string) => { const exists = wishlist.includes(productId); setWishlist((items) => exists ? items.filter((id) => id !== productId) : [productId, ...items]); if (status === 'authenticated') void (exists ? deleteFavorite(productId) : putFavorite(productId)).catch(() => notify('Não foi possível atualizar os favoritos.', 'error')); notify(exists ? 'Removido dos favoritos' : 'Adicionado aos favoritos', 'info'); }, [notify, status, wishlist]);
  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);
  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((total, item) => total + (demoProducts.find((product) => product.id === item.productId)?.price ?? 0) * item.quantity, 0), [cart]);
  const placeOrder = useCallback(() => null, []);
  const dismissToast = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  return <StoreContext.Provider value={{ cart, wishlist, orders, toasts, ready, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartSubtotal, toggleWishlist, isWishlisted, placeOrder, notify, dismissToast }}>{children}</StoreContext.Provider>;
}
export function useStore(): StoreContextValue { const value = useContext(StoreContext); if (!value) throw new Error('useStore deve ser usado dentro de StoreProvider'); return value; }
