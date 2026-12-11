import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import type { Product } from '@/types';

export type ApiMoney = { amount: number; currency: string };
export type ApiVariant = { id: string; sku: string; attributes: Record<string, string>; price: ApiMoney; old_price: ApiMoney | null; stock: number };
export type ApiProduct = {
  id: string; slug: string; name: string; description: string; brand: string | null; condition: string;
  category: { slug: string; name: string }; store: { id: string; slug: string; name: string };
  price: ApiMoney; old_price: ApiMoney | null; rating: number; reviews: number; sold: number; stock: number;
  featured: boolean; image: string | null; images: { url: string; alt: string }[]; variants?: ApiVariant[];
};
export type ApiPage<T> = { data: T[]; meta: { current_page: number; last_page: number; per_page: number; total: number } };
export type ProductSort = 'featured' | 'newest' | 'popular' | 'rating' | 'price_asc' | 'price_desc';
export type ProductFilters = { q?: string; category?: string; slugs?: string[]; minPrice?: number; maxPrice?: number; onSale?: boolean; minRating?: number; featured?: boolean; sort?: ProductSort; page?: number; perPage?: number };

const money = (value: ApiMoney) => value.amount / 100;
const placeholder = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#f4f4f4"/></svg>');

export function toProduct(product: ApiProduct): Product {
  const attributes = product.variants?.[0]?.attributes ?? {};
  return {
    id: product.slug, name: product.name, description: product.description, price: money(product.price),
    ...(product.old_price ? { oldPrice: money(product.old_price) } : {}), rating: product.rating, reviewCount: product.reviews,
    sold: product.sold, stock: product.stock, categoryId: product.category.slug, sellerId: product.store.id, sellerName: product.store.name,
    images: product.images.length ? product.images.map((image) => image.url) : [product.image ?? placeholder],
    colors: attributes.color ? [attributes.color] : undefined,
    sizes: attributes.size ? [attributes.size] : undefined, createdAt: new Date().toISOString(), freeShipping: true,
  };
}

function queryString(filters: ProductFilters): string {
  const p = new URLSearchParams();
  const set = (key: string, value: string | number | undefined) => { if (value !== undefined && value !== '') p.set(key, String(value)); };
  set('q', filters.q?.trim()); set('category', filters.category); set('sort', filters.sort); set('page', filters.page); set('per_page', filters.perPage);
  if (filters.slugs?.length) set('slugs', filters.slugs.join(','));
  if (filters.minPrice !== undefined) set('price_min', Math.round(filters.minPrice * 100));
  if (filters.maxPrice !== undefined) set('price_max', Math.round(filters.maxPrice * 100));
  if (filters.onSale) set('on_sale', 1); if (filters.minRating !== undefined) set('rating_min', filters.minRating); if (filters.featured) set('featured', 1);
  const value = p.toString(); return value ? `?${value}` : '';
}

export const fetchProducts = (filters: ProductFilters, signal?: AbortSignal) => api<ApiPage<ApiProduct>>(`/products${queryString(filters)}`, signal ? { signal } : {});
export const fetchProduct = async (slug: string, signal?: AbortSignal) => (await api<{ data: ApiProduct }>(`/products/${encodeURIComponent(slug)}`, signal ? { signal } : {})).data;
export const fetchRelated = async (slug: string, limit = 6, signal?: AbortSignal) => (await api<{ data: ApiProduct[] }>(`/products/${encodeURIComponent(slug)}/related?limit=${limit}`, signal ? { signal } : {})).data;
export const fetchCategories = async () => (await api<{ data: { slug: string; name: string }[] }>('/categories')).data;
export const productQuery = (slug: string) => queryOptions({ queryKey: ['product', slug], queryFn: ({ signal }) => fetchProduct(slug, signal), staleTime: 60_000 });
export function useProducts(filters: ProductFilters) { return useQuery({ queryKey: ['products', filters], queryFn: ({ signal }) => fetchProducts(filters, signal), placeholderData: keepPreviousData, staleTime: 60_000, retry: 1 }); }
export function useProduct(slug: string) { return useQuery({ ...productQuery(slug), enabled: Boolean(slug) }); }
export function useRelatedProducts(slug: string) { return useQuery({ queryKey: ['products', 'related', slug], queryFn: ({ signal }) => fetchRelated(slug, 6, signal), enabled: Boolean(slug), staleTime: 60_000 }); }
export function useCategories() { return useQuery({ queryKey: ['categories'], queryFn: fetchCategories, staleTime: 300_000 }); }
export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
