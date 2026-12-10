import { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { products, reviews, sellers, categories } from '@/data/catalog';
import type { Product } from '@/types';
import { useParams } from 'react-router-dom';
import { useStore } from '@/store/StoreContext';
import { useRouter } from '@/router';
import { cn, formatDate, formatPrice } from '@/lib/format';
import { DiscountBadge, FreeShippingBadge, Price, Rating, StockBadge } from '@/components/shared';
import { ProductCard } from '@/components/ProductCard';

export function ProductPage() {
  const { productId = '' } = useParams();
  const product = products.find((p) => p.id === productId);
  const { addToCart, toggleWishlist, isWishlisted, notify } = useStore();
  const { navigate } = useRouter();

  const [imgIndex, setImgIndex] = useState(0);
  const [color, setColor] = useState<string | undefined>();
  const [size, setSize] = useState<string | undefined>();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setImgIndex(0);
    setQty(1);
    setColor(undefined);
    setSize(undefined);
  }, [productId]);

  const productReviews = useMemo(() => reviews.filter((r) => r.productId === productId), [productId]);
  const related = useMemo(
    () =>
      products
        .filter((p) => p.id !== productId && (p.categoryId === product?.categoryId || p.sellerId === product?.sellerId))
        .slice(0, 6),
    [productId, product],
  );

  if (!product) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Produto não encontrado</h1>
        <p className="text-neutral-500">O produto que procuras já não está disponível.</p>
        <button
          onClick={() => navigate('/produtos')}
          className="rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          Explorar produtos
        </button>
      </div>
    );
  }

  const seller = sellers.find((s) => s.id === product.sellerId)!;
  const outOfStock = product.stock === 0;
  const wished = isWishlisted(product.id);
  const variant = [color, size].filter(Boolean).join(' / ') || undefined;

  const buyNow = () => {
    addToCart(product.id, qty, variant);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav className="mb-5 flex items-center gap-1.5 text-sm text-neutral-500">
        <button onClick={() => navigate('/')} className="hover:text-primary-700">Início</button>
        <ChevronRight className="h-3.5 w-3.5" />
        <button
          onClick={() => navigate(`/produtos?cat=${product.categoryId}`)}
          className="hover:text-primary-700"
        >
          {categories.find((c) => c.id === product.categoryId)?.name ?? product.categoryId}
        </button>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-neutral-800">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,480px)_1fr_280px]">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <img src={product.images[imgIndex]} alt={product.name} className="h-full w-full object-cover" />
            <span className="absolute left-3 top-3">
              <DiscountBadge product={product} />
            </span>
            <button
              onClick={() => toggleWishlist(product.id)}
              className={cn(
                'absolute right-3 top-3 rounded-full bg-white/90 p-2.5 shadow transition-colors',
                wished ? 'text-error-500' : 'text-neutral-500 hover:text-error-500',
              )}
              aria-label="Favorito"
            >
              <Heart className={cn('h-5 w-5', wished && 'fill-error-500')} />
            </button>
          </div>
          <div className="flex gap-2">
            {product.images.map((src, i) => (
              <button
                key={src}
                onClick={() => setImgIndex(i)}
                className={cn(
                  'h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors sm:h-20 sm:w-20',
                  i === imgIndex ? 'border-primary-600' : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-xl font-bold leading-snug text-neutral-900 sm:text-2xl">{product.name}</h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Rating value={product.rating} count={product.reviewCount} size="md" />
            <span className="text-sm text-neutral-400">|</span>
            <span className="text-sm text-neutral-500">{product.sold.toLocaleString('pt-PT')} vendidos</span>
            <StockBadge stock={product.stock} />
          </div>

          <div className="rounded-xl bg-neutral-100 p-4">
            <Price product={product} large />
            {product.oldPrice && (
              <p className="mt-1 text-sm font-semibold text-error-600">
                Poupa {formatPrice(product.oldPrice - product.price)} ({Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%)
              </p>
            )}
          </div>

          {product.colors && (
            <div>
              <p className="mb-2 text-sm font-semibold">Cor: <span className="font-normal text-neutral-600">{color ?? 'Escolhe uma opção'}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      'rounded-lg border px-3.5 py-1.5 text-sm transition-colors',
                      color === c
                        ? 'border-primary-600 bg-primary-50 font-semibold text-primary-700'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400',
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes && (
            <div>
              <p className="mb-2 text-sm font-semibold">Tamanho: <span className="font-normal text-neutral-600">{size ?? 'Escolhe uma opção'}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={cn(
                      'h-9 w-12 rounded-lg border text-sm transition-colors',
                      size === s
                        ? 'border-primary-600 bg-primary-50 font-semibold text-primary-700'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400',
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-lg border border-neutral-200">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2.5 text-neutral-600 hover:text-neutral-900 disabled:opacity-30"
                disabled={qty <= 1}
                aria-label="Diminuir"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                className="p-2.5 text-neutral-600 hover:text-neutral-900"
                aria-label="Aumentar"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-xs text-neutral-400">{product.stock} disponíveis</span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => addToCart(product.id, qty, variant)}
              disabled={outOfStock}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-primary-600 py-3 text-sm font-bold text-primary-700 transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400"
            >
              <ShoppingCart className="h-4 w-4" /> Adicionar ao carrinho
            </button>
            <button
              onClick={buyNow}
              disabled={outOfStock}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              <Zap className="h-4 w-4" /> Comprar agora
            </button>
          </div>

          <div className="rounded-xl border border-neutral-200 p-4">
            <h2 className="mb-3 text-sm font-bold">Descrição</h2>
            <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border border-neutral-200 p-4">
            <button onClick={() => notify('Página da loja disponível em breve — demonstração', 'info')} className="flex w-full items-start gap-3 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                <Store className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-bold text-neutral-900">{seller.name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
                  <Rating value={seller.rating} /> · {seller.followers.toLocaleString('pt-PT')} seguidores
                </span>
                <span className="mt-0.5 block text-xs text-neutral-400">
                  Desde {seller.since} · {seller.location}
                </span>
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 text-sm">
            <span className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-primary-600" />
              <span>
                <span className="block font-semibold">
                  {product.freeShipping ? 'Portes grátis' : formatPrice(3.5)}
                </span>
                <span className="text-xs text-neutral-500">Entrega estimada: 3-5 dias úteis</span>
              </span>
            </span>
            <span className="flex items-start gap-2.5">
              <RotateCcw className="h-4 w-4 shrink-0 text-primary-600" />
              <span>
                <span className="block font-semibold">Devolução grátis</span>
                <span className="text-xs text-neutral-500">Até 14 dias após receção</span>
              </span>
            </span>
            <span className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary-600" />
              <span>
                <span className="block font-semibold">Compra protegida</span>
                <span className="text-xs text-neutral-500">Reembolso garantido pelo Kikis</span>
              </span>
            </span>
            <span className="flex items-start gap-2.5">
              <Package className="h-4 w-4 shrink-0 text-primary-600" />
              <span>
                <span className="block font-semibold">Entrega rápida</span>
                <span className="text-xs text-neutral-500">Envio em 24 horas úteis</span>
              </span>
            </span>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">Avaliações e comentários</h2>
        {productReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
            Ainda não há avaliações para este produto. Seja o primeiro a avaliar após a compra.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {productReviews.map((r) => (
              <article key={r.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
                      {r.author.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{r.author}</p>
                      <Rating value={r.rating} />
                    </div>
                  </div>
                  <span className="text-xs text-neutral-400">{formatDate(r.date)}</span>
                </div>
                <h3 className="mt-3 text-sm font-bold">{r.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-600">{r.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Também te pode interessar</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
