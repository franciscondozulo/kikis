import { api } from '@/lib/api';
import type { ApiPage } from '@/lib/catalog-api';

export type SellerStore = { id: string; slug: string; name: string; status: string; can_sell?: boolean; hub?: string | null };
export type SellerDashboard = {
  store: SellerStore;
  today: { orders: number; revenue: number };
  pending: number;
  active_products: number;
};
export type SellerImage = { id: number; url: string; alt: string | null };
export type SellerProduct = {
  public_id: string; slug: string; name: string; description: string; brand: string | null; condition: 'new' | 'used' | 'refurbished';
  status: 'draft' | 'active' | 'archived'; price_amount: number; compare_at_amount: number | null; stock_total: number;
  category?: { slug: string; name: string } | null; images: SellerImage[];
};
export type SellerProductInput = {
  category: string; name: string; description: string; brand?: string; condition: 'new' | 'used' | 'refurbished';
  price_amount: number; compare_at_amount?: number | null; stock_total?: number;
};
export type SellerOrderItem = { product: string; name: string; sku: string; quantity: number; unit_price: { amount: number; currency: string }; line_total: { amount: number; currency: string } };
export type SellerOrder = {
  id: string; public_id: string; status: 'pending' | 'picked_up' | 'delivered' | 'cancelled';
  created_at: string; subtotal_amount: number; commission_amount: number | null;
  items: SellerOrderItem[];
  order?: { number: string; destination: { recipient_name: string; phone: string; province: string; municipality: string } | null };
};
export type InventoryMovement = {
  id: string; delta: number; reason: string; created_at: string;
  product?: { public_id: string; name: string } | null;
};

export const fetchSellerStores = async () => (await api<{ data: SellerStore[] }>('/seller/stores')).data;
export const fetchSellerDashboard = async (storeId: string) => (await api<{ data: SellerDashboard }>(`/seller/dashboard?store=${encodeURIComponent(storeId)}`)).data;
export const updateSellerStore = async (storeId: string, input: { name?: string; description?: string; phone?: string; pickup_address?: string; pickup_reference?: string }) => (await api<{ data: SellerStore }>(`/seller/stores/${encodeURIComponent(storeId)}`, { method: 'PUT', body: input })).data;
export const fetchSellerProducts = async (storeId: string, page = 1) => (await api<ApiPage<SellerProduct>>(`/seller/stores/${encodeURIComponent(storeId)}/products?page=${page}`)).data;
export const createSellerProduct = async (storeId: string, input: SellerProductInput & { stock_total: number }) => (await api<{ data: SellerProduct }>(`/seller/stores/${encodeURIComponent(storeId)}/products`, { method: 'POST', body: input })).data;
export const updateSellerProduct = async (storeId: string, productId: string, input: Partial<Omit<SellerProductInput, 'stock_total'>> & { status?: 'draft' | 'active' | 'archived' }) => (await api<{ data: SellerProduct }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`, { method: 'PUT', body: input })).data;
export const deleteSellerProduct = (storeId: string, productId: string) => api(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`, { method: 'DELETE' });
export const adjustSellerStock = async (storeId: string, productId: string, delta: number, reason: 'restock' | 'correction' | 'manual') => (await api<{ data: { public_id: string; stock_total: number } }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/stock`, { method: 'POST', body: { delta, reason } })).data;
export const fetchSellerOrders = async (storeId: string, page = 1) => (await api<ApiPage<SellerOrder>>(`/seller/stores/${encodeURIComponent(storeId)}/orders?page=${page}`)).data;
export const fetchSellerInventory = async (storeId: string, page = 1) => (await api<ApiPage<InventoryMovement>>(`/seller/stores/${encodeURIComponent(storeId)}/inventory?page=${page}`)).data;
export const uploadSellerImage = async (storeId: string, productId: string, file: File) => {
  const body = new FormData();
  body.append('image', file);
  return (await api<{ data: SellerImage }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/images`, { method: 'POST', body })).data;
};
export const setSellerCover = async (storeId: string, productId: string, imageId: number) => (await api<{ data: SellerImage[] }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/images/${imageId}/cover`, { method: 'PUT' })).data;
export const deleteSellerImage = (storeId: string, productId: string, imageId: number) => api(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/images/${imageId}`, { method: 'DELETE' });
