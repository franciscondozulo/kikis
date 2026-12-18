import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem } from '@/types';
import { useAuth } from '@/lib/auth';
import { cartToLines, deleteCart, deleteFavorite, fetchCart, fetchFavorites, mergeCart, mergeFavorites, putCartItem, putFavorite, MAX_PER_LINE } from '@/lib/shop-api';

export interface Toast { id: number; message: string; tone: 'success' | 'info' | 'error'; }
interface StoreContextValue {
  cart: CartItem[]; wishlist: string[]; toasts: Toast[]; ready: boolean;
  addToCart: (productId: string, quantity?: number, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void; cartCount: number;
  toggleWishlist: (productId: string) => void; isWishlisted: (productId: string) => boolean;
  notify: (message: string, tone?: Toast['tone']) => void; dismissToast: (id: number) => void;
}
const StoreContext = createContext<StoreContextValue | null>(null);
function read<T>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
let toastId = 0;
export function StoreProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const userId = user?.id ?? null;
  const [cart, setCart] = useState<CartItem[]>(() => read('kikis:cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => read('kikis:wishlist', []));
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  // Dono actual da sacola: 'guest', o id do utilizador, ou null antes da primeira sincronização.
  const owner = useRef<string | null>(null);
  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => { const id = ++toastId; setToasts((items) => [...items, { id, message, tone }]); window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3200); }, []);

  useEffect(() => {
    if (status === 'loading') return;
    const next = userId ?? 'guest';
    const previous = owner.current;
    if (previous === next) return;
    owner.current = next;

    // Saiu da conta: os dados dessa conta não podem ficar no navegador.
    if (previous !== null && previous !== 'guest') {
      setCart([]); setWishlist([]);
      localStorage.removeItem('kikis:cart'); localStorage.removeItem('kikis:wishlist');
    }
    const localCart = read<CartItem[]>('kikis:cart', []); const localWishlist = read<string[]>('kikis:wishlist', []);
    if (next === 'guest') { setCart(localCart); setWishlist(localWishlist); setReady(true); return; }

    setReady(false);
    void Promise.allSettled([localCart.length ? mergeCart(localCart) : fetchCart(), localWishlist.length ? mergeFavorites(localWishlist) : fetchFavorites()]).then(([cartResult, wishlistResult]) => {
      if (owner.current !== next) return;
      if (cartResult.status === 'fulfilled') { setCart(cartToLines(cartResult.value)); localStorage.removeItem('kikis:cart'); } else setCart(localCart);
      if (wishlistResult.status === 'fulfilled') { setWishlist(wishlistResult.value); localStorage.removeItem('kikis:wishlist'); } else setWishlist(localWishlist);
      setReady(true);
    });
  }, [status, userId]);
  useEffect(() => { if (ready && status === 'guest') { localStorage.setItem('kikis:cart', JSON.stringify(cart)); localStorage.setItem('kikis:wishlist', JSON.stringify(wishlist)); } }, [cart, wishlist, ready, status]);

  const addToCart = useCallback((productId: string, quantity = 1, variant?: string) => {
    const same = (item: CartItem) => item.productId === productId && item.variant === variant;
    // A API define (não soma) a quantidade: envia-se o total da linha.
    const total = Math.min(MAX_PER_LINE, (cart.find(same)?.quantity ?? 0) + quantity);
    setCart((items) => items.some(same) ? items.map((item) => same(item) ? { ...item, quantity: total } : item) : [...items, { productId, quantity: total, variant }]);
    if (status === 'authenticated') void putCartItem(productId, total).catch(() => notify('Não foi possível atualizar a sacola na conta.', 'error'));
    notify('Produto adicionado à sacola');
  }, [cart, notify, status]);
  const updateQuantity = useCallback((productId: string, quantity: number, variant?: string) => { const next = Math.max(0, Math.min(MAX_PER_LINE, quantity)); setCart((items) => next === 0 ? items.filter((item) => !(item.productId === productId && item.variant === variant)) : items.map((item) => item.productId === productId && item.variant === variant ? { ...item, quantity: next } : item)); if (status === 'authenticated') void putCartItem(productId, next).catch(() => notify('Não foi possível atualizar a sacola.', 'error')); }, [notify, status]);
  const removeFromCart = useCallback((productId: string, variant?: string) => updateQuantity(productId, 0, variant), [updateQuantity]);
  const clearCart = useCallback(() => { setCart([]); if (status === 'authenticated') void deleteCart(); }, [status]);
  const toggleWishlist = useCallback((productId: string) => { const exists = wishlist.includes(productId); setWishlist((items) => exists ? items.filter((id) => id !== productId) : [productId, ...items]); if (status === 'authenticated') void (exists ? deleteFavorite(productId) : putFavorite(productId)).catch(() => notify('Não foi possível atualizar os favoritos.', 'error')); notify(exists ? 'Removido dos favoritos' : 'Adicionado aos favoritos', 'info'); }, [notify, status, wishlist]);
  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);
  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart]);
  const dismissToast = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  return <StoreContext.Provider value={{ cart, wishlist, toasts, ready, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, toggleWishlist, isWishlisted, notify, dismissToast }}>{children}</StoreContext.Provider>;
}
export function useStore(): StoreContextValue { const value = useContext(StoreContext); if (!value) throw new Error('useStore deve ser usado dentro de StoreProvider'); return value; }
