import { Heart, ShoppingCart } from 'lucide-react';
import type { Product } from '@/types';
import { sellers } from '@/data/catalog';
import { useStore } from '@/store/StoreContext';
import { useRouter } from '@/router';
import { formatCompact, cn } from '@/lib/format';
import { DiscountBadge, FreeShippingBadge, Price, Rating } from '@/components/shared';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const { navigate } = useRouter();
  const seller = sellers.find((s) => s.id === product.sellerId);
  const wished = isWishlisted(product.id);
  const outOfStock = product.stock === 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-200/70">
      <button
        onClick={() => navigate(`/produto/${product.id}`)}
        className="relative block aspect-square w-full overflow-hidden bg-neutral-100"
        aria-label={`Ver ${product.name}`}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
          <DiscountBadge product={product} />
        </span>
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/60">
            <span className="rounded-full bg-neutral-900/85 px-4 py-1.5 text-sm font-semibold text-white">
              Esgotado
            </span>
          </span>
        )}
      </button>

      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label={wished ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        className={cn(
          'absolute right-2 top-2 rounded-full p-2 shadow-sm transition-colors',
          wished ? 'bg-error-50 text-error-500' : 'bg-white/90 text-neutral-500 hover:text-error-500',
        )}
      >
        <Heart className={cn('h-4 w-4', wished && 'fill-error-500')} />
      </button>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <button
          onClick={() => navigate(`/produto/${product.id}`)}
          className="line-clamp-2 text-left text-sm leading-snug text-neutral-800 hover:text-primary-700"
        >
          {product.name}
        </button>
        <Price product={product} />
        <Rating value={product.rating} count={product.reviewCount} />
        <p className="text-xs text-neutral-400">{formatCompact(product.sold)} vendidos</p>
        <p className="truncate text-xs text-neutral-500">{seller?.name}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <FreeShippingBadge show={product.freeShipping} />
          <button
            onClick={() => addToCart(product.id)}
            disabled={outOfStock}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              outOfStock
                ? 'cursor-not-allowed bg-neutral-100 text-neutral-400'
                : 'bg-primary-600 text-white hover:bg-primary-700 active:scale-95',
            )}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Comprar
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="skeleton aspect-square w-full" />
      <div className="flex flex-col gap-2 p-3">
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-6 w-1/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}
