import { Star } from 'lucide-react';
import type { Product } from '@/types';
import { discountPercent, formatPrice, cn } from '@/lib/format';

export function Rating({ value, count, size = 'sm' }: { value: number; count?: number; size?: 'sm' | 'md' }) {
  const stars = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              stars,
              i <= Math.round(value) ? 'fill-accent-400 text-accent-400' : 'fill-neutral-200 text-neutral-200',
            )}
          />
        ))}
      </span>
      <span className={cn('text-neutral-600', size === 'sm' ? 'text-xs' : 'text-sm')}>
        {value.toFixed(1)}
        {count !== undefined && <span className="text-neutral-400"> ({count.toLocaleString('pt-PT')})</span>}
      </span>
    </span>
  );
}

export function DiscountBadge({ product }: { product: Product }) {
  const pct = discountPercent(product.price, product.oldPrice);
  if (!pct) return null;
  return (
    <span className="inline-flex items-center rounded bg-error-100 px-1.5 py-0.5 text-[11px] font-semibold text-error-700">
      −{pct}%
    </span>
  );
}

export function FreeShippingBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="inline-flex items-center rounded bg-primary-50 px-1.5 py-0.5 text-[11px] font-semibold text-primary-700">
      Portes grátis
    </span>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0)
    return (
      <span className="inline-flex items-center rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-semibold text-neutral-500">
        Esgotado
      </span>
    );
  if (stock <= 20)
    return (
      <span className="inline-flex items-center rounded bg-warning-100 px-1.5 py-0.5 text-[11px] font-semibold text-warning-700">
        Últimas {stock} unidades
      </span>
    );
  return (
    <span className="inline-flex items-center rounded bg-primary-50 px-1.5 py-0.5 text-[11px] font-semibold text-primary-700">
      Em stock
    </span>
  );
}

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className={cn('font-bold text-neutral-900', large ? 'text-3xl' : 'text-lg')}>
        {formatPrice(product.price)}
      </span>
      {product.oldPrice && product.oldPrice > product.price && (
        <span className={cn('text-neutral-400 line-through', large ? 'text-base' : 'text-xs')}>
          {formatPrice(product.oldPrice)}
        </span>
      )}
    </span>
  );
}
