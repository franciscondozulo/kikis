import { useQuery } from '@tanstack/react-query';
import { fetchProducts, toProduct } from '@/lib/catalog-api';
import type { Product } from '@/types';

export function useProductsBySlugs(slugs: string[]) {
  const unique = [...new Set(slugs)].sort();
  const query = useQuery({
    queryKey: ['products', 'slugs', unique],
    queryFn: ({ signal }) => fetchProducts({ slugs: unique, perPage: 100 }, signal),
    enabled: unique.length > 0,
    staleTime: 60_000,
  });
  const products: Product[] = query.data ? query.data.data.map(toProduct) : [];
  return { products, bySlug: Object.fromEntries(products.map((p) => [p.id, p])), loading: query.isPending, error: query.isError };
}
