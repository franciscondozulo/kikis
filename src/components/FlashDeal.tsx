import { toProduct, useProducts } from "@/lib/catalog-api";
import { formatPrice } from "@/lib/format";
import { useRouter } from "@/router";
import { Timer } from "lucide-react";
import { useMemo } from "react";

export const FlashDeal = () => {
  const { navigate } = useRouter();
  const { data } = useProducts({ onSale: true, perPage: 24 });
  const deals = useMemo(() => (data?.data ?? []).map(toProduct), [data]);
  const deal = deals.find((p) => p.oldPrice);

  if (!deal) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 bg-error-500 px-5 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
          <Timer className="h-4 w-4" /> Oferta relâmpago
        </h2>
      </div>
      <div
        className="flex flex-col sm:flex-row cursor-pointer sm:items-center gap-5 p-5"
        onClick={() => navigate(`/produto/${deal.id}`)}
      >
        <img
          src={deal.images[0]}
          alt={deal.name}
          className="h-28 w-28 mx-auto shrink-0 rounded-xl object-cover sm:h-36 sm:w-36"
        />
        <div className="min-w-0">
          <p className="line-clamp-2 font-semibold text-neutral-900">
            {deal.name}
          </p>
          <p className="mt-1 text-xs text-neutral-500">{deal.sellerName}</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-extrabold text-error-600">
              {formatPrice(deal.price)}
            </span>
            {deal.oldPrice && (
              <span className="text-sm text-neutral-400 line-through">
                {formatPrice(deal.oldPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}