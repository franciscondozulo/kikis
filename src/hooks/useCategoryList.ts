import { useCategories } from '@/lib/catalog-api';

export function useCategoryList() {
  const query = useCategories();
  return {
    categories: query.data ?? [],
    loading: query.isPending,
    error: query.isError,
  };
}
