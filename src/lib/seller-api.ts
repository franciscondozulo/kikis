import { api } from '@/lib/api';
import type { ApiPage, ApiProduct } from '@/lib/catalog-api';

export type SellerStore = { id: string; slug: string; name: string; status: string };
export type SellerDashboard = {
  store: SellerStore;
  today: { orders: number; revenue: number };
  pending: number;
  active_products: number;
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
export const fetchSellerProducts = async (storeId: string, page = 1) => (await api<ApiPage<ApiProduct & { status: string; stock_total: number }>>(`/seller/stores/${encodeURIComponent(storeId)}/products?page=${page}`)).data;
export const createSellerProduct = async (storeId: string, input: { category: string; name: string; description: string; brand?: string; condition?: 'new' | 'used' | 'refurbished'; price_amount: number; compare_at_amount?: number; stock_total: number; is_featured?: boolean; image_url?: string }) => (await api<{ data: ApiProduct }>(`/seller/stores/${encodeURIComponent(storeId)}/products`, { method: 'POST', body: input })).data;
export const updateSellerProduct = async (storeId: string, productId: string, input: { name?: string; description?: string; price_amount?: number; stock_total?: number; is_featured?: boolean; image_url?: string; status?: 'draft' | 'active' | 'archived' }) => (await api<{ data: ApiProduct }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`, { method: 'PUT', body: input })).data;
export const deleteSellerProduct = (storeId: string, productId: string) => api(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}`, { method: 'DELETE' });
export const adjustSellerStock = async (storeId: string, productId: string, delta: number, reason: 'restock' | 'correction' | 'manual') => (await api<{ data: { public_id: string; stock_total: number } }>(`/seller/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/stock`, { method: 'POST', body: { delta, reason } })).data;
export const fetchSellerOrders = async (storeId: string, page = 1) => (await api<ApiPage<SellerOrder>>(`/seller/stores/${encodeURIComponent(storeId)}/orders?page=${page}`)).data;
export const updateSellerOrderStatus = async (storeId: string, orderId: string, status: SellerOrder['status']) => (await api<{ data: SellerOrder }>(`/seller/stores/${encodeURIComponent(storeId)}/orders/${encodeURIComponent(orderId)}/status`, { method: 'PUT', body: { status } })).data;
export const fetchSellerInventory = async (storeId: string, page = 1) => (await api<ApiPage<InventoryMovement>>(`/seller/stores/${encodeURIComponent(storeId)}/inventory?page=${page}`)).data;
