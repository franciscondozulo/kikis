import { useQuery } from '@tanstack/react-query';
import { fetchProducts, toProduct } from '@/lib/catalog-api';
import type { Product } from '@/types';

export function useProductsBySlugs(slugs: string[]) {
  const unique = [...new Set(slugs)].sort();
  const query = useQuery({
    queryKey: ['products', 'slugs', unique],
    // A API aceita no máximo 48 produtos por pedido.
    queryFn: async ({ signal }) => {
      const chunks = Array.from({ length: Math.ceil(unique.length / 48) }, (_, i) => unique.slice(i * 48, (i + 1) * 48));
      const pages = await Promise.all(chunks.map((part) => fetchProducts({ slugs: part, perPage: 48 }, signal)));
      return pages.flatMap((page) => page.data);
    },
    enabled: unique.length > 0,
    staleTime: 60_000,
  });
  const products: Product[] = query.data ? query.data.map(toProduct) : [];
  return { products, bySlug: Object.fromEntries(products.map((p) => [p.id, p])), loading: query.isPending, error: query.isError };
}
