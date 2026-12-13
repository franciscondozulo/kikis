import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '@/store/StoreContext';
import { useProductsBySlugs } from '@/hooks/useProductsBySlugs';
import { useRouter } from '@/router';
import { formatPrice } from '@/lib/format';

const FREE_SHIPPING_THRESHOLD = 50_000;
const SHIPPING_COST = 2_500;

export function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const { navigate } = useRouter();
  const { bySlug, loading } = useProductsBySlugs(cart.map((item) => item.productId));

  const cartSubtotal = cart.reduce((total, item) => total + (bySlug[item.productId]?.price ?? 0) * item.quantity, 0);
  const shipping = cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = cartSubtotal + shipping;
  const missing = FREE_SHIPPING_THRESHOLD - cartSubtotal;

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100">
          <ShoppingBag className="h-9 w-9 text-neutral-400" />
        </span>
        <h1 className="text-2xl font-bold">O teu carrinho está vazio</h1>
        <p className="max-w-sm text-neutral-500">
          Explora o marketplace e encontra tudo o que precisas, dos melhores vendedores.
        </p>
        <button
          onClick={() => navigate('/produtos')}
          className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
        >
          Explorar produtos
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold">Carrinho de compras</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {missing > 0 && (
            <div className="rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-600">
              Adiciona mais {formatPrice(missing)} para teres <strong>portes grátis</strong>.
            </div>
          )}
          {cart.map((item) => {
            const p = bySlug[item.productId];
            if (!p) return null;
            return (
              <article
                key={`${item.productId}-${item.variant ?? ''}`}
                className="flex gap-4 rounded-xl border border-neutral-200 bg-white p-4"
              >
                <button onClick={() => navigate(`/produto/${p.id}`)} className="shrink-0">
                  <img src={p.images[0]} alt={p.name} className="h-24 w-24 rounded-lg object-cover" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <button
                    onClick={() => navigate(`/produto/${p.id}`)}
                    className="line-clamp-2 text-left text-sm font-semibold text-neutral-900 hover:text-primary-700"
                  >
                    {p.name}
                  </button>
                  {item.variant && <p className="mt-0.5 text-xs text-neutral-500">{item.variant}</p>}
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {p.freeShipping ? 'Portes grátis' : `Portes ${formatPrice(3.5)}`}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <div className="flex items-center rounded-lg border border-neutral-200">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variant)}
                        className="p-2 text-neutral-600 hover:text-neutral-900"
                        aria-label="Diminuir"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variant)}
                        className="p-2 text-neutral-600 hover:text-neutral-900"
                        aria-label="Aumentar"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-bold">{formatPrice(p.price * item.quantity)}</span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.productId, item.variant)}
                  className="self-start rounded-full p-2 text-neutral-400 transition-colors hover:bg-error-50 hover:text-error-500"
                  aria-label="Remover"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>

        <aside className="sticky top-32 rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold">Resumo da encomenda</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Subtotal</dt>
              <dd className="font-semibold">{formatPrice(cartSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Custos de entrega</dt>
              <dd className="font-semibold">{shipping === 0 ? <span className="text-primary-700">Grátis</span> : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-neutral-100 pt-3 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-extrabold text-primary-700">{formatPrice(total)}</dd>
            </div>
          </dl>
          <button
            onClick={() => navigate('/checkout')}
            disabled={loading}
            className="mt-5 w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-700 disabled:opacity-60"
          >
            Finalizar compra
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-neutral-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Compra protegida Kikis
          </p>
        </aside>
      </div>
      {loading && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 animate-pulse bg-primary-600/20" />
      )}
    </div>
  );
}
