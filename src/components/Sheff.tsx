import { toProduct } from "@/lib/catalog-api";
import { ArrowRight } from "lucide-react";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

export const Shelf = ({
  title,
  subtitle,
  products,
  loading,
  action,
  grid,
}: {
  title: string;
  subtitle?: string;
  products: ReturnType<typeof toProduct>[];
  loading: boolean;
  action?: { label: string; onClick: () => void };
  grid?: string;
}) => {
  if (!loading && products.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-neutral-500">{subtitle}</p>
          )}
        </div>
        {action && (
          <button
            onClick={action.onClick}
            className="flex shrink-0 items-center gap-2 text-sm font-semibold text-primary-700 transition-colors hover:text-primary-600"
          >
            {action.label}
            <ArrowRight size="16"/>
          </button>
        )}
      </div>
      {loading ? (
        <div className={grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className={grid}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
