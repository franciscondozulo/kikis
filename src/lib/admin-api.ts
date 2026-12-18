import { api } from '@/lib/api';

export type AdminUser = { public_id: string; name: string; email: string; role: string; status: string; created_at: string };
export type AdminStore = { public_id: string; slug: string; name: string; status: string; created_at?: string; hub?: { public_id: string; name: string } | null };
export type AdminHub = { public_id: string; slug: string; name: string; status: 'active' | 'inactive'; address: string | null; stores_count: number; province?: { name: string } | null };
export type AdminProduct = { public_id: string; name: string; slug: string; status: string; is_featured: boolean; store?: { name: string }; category?: { name: string } | null; created_at?: string };
export type AdminCategory = { slug: string; name: string };
export type AdminOrder = { public_id: string; number: string; status: string; total_amount: number; commission_amount: number | null; placed_at: string | null; created_at: string };
export type AdminPayment = { public_id: string; method: string; status: string; amount: { amount: number; currency: string } | number; created_at: string };
export type AdminDashboard = {
  users: number; stores: number; stores_pending: number; orders: number; orders_placed: number;
  gross_volume: number; commission: number; products: number;
};
export type AdminCommissions = { default_rate_bps: number; per_store: { store: { public_id: string; slug: string; name: string }; volume: number; commission: number }[] };
export type Page<T> = { data: T[]; meta: { current_page: number; last_page: number; total: number } };

export const fetchAdminDashboard = async () => (await api<{ data: AdminDashboard }>('/admin/dashboard')).data;
export const fetchAdminUsers = async (page = 1) => (await api<Page<AdminUser>>(`/admin/users?page=${page}`)).data;
export const updateAdminUser = async (id: string, input: { status?: 'active' | 'blocked'; role?: string }) => (await api<{ data: AdminUser }>(`/admin/users/${encodeURIComponent(id)}`, { method: 'PUT', body: input })).data;
export const fetchAdminStores = async (page = 1) => (await api<Page<AdminStore>>(`/admin/stores?page=${page}`)).data;
export const fetchAdminHubs = async () => (await api<{ data: AdminHub[] }>('/admin/hubs')).data;
export const createAdminHub = async (input: { name: string; province?: string; address?: string }) => (await api<{ data: AdminHub }>('/admin/hubs', { method: 'POST', body: input })).data;
export const updateAdminHub = async (id: string, status: 'active' | 'inactive') => (await api<{ data: AdminHub }>(`/admin/hubs/${encodeURIComponent(id)}`, { method: 'PUT', body: { status } })).data;
export const createAdminStore = async (input: { name: string; hub: string; owner_email?: string }) => (await api<{ data: AdminStore }>('/admin/stores', { method: 'POST', body: input })).data;
export const addStoreMember = (id: string, email: string) => api(`/admin/stores/${encodeURIComponent(id)}/members`, { method: 'PUT', body: { email } });
export const updateAdminStore = async (id: string, status: 'pending' | 'active' | 'suspended') => (await api<{ data: AdminStore }>(`/admin/stores/${encodeURIComponent(id)}`, { method: 'PUT', body: { status } })).data;
export const fetchAdminProducts = async (page = 1) => (await api<Page<AdminProduct>>(`/admin/products?page=${page}`)).data;
export const updateAdminProduct = async (id: string, input: { status?: 'draft' | 'active' | 'archived'; is_featured?: boolean }) => (await api<{ data: AdminProduct }>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PUT', body: input })).data;
export const fetchAdminCategories = async () => (await api<{ data: AdminCategory[] }>('/admin/categories')).data;
export const createAdminCategory = async (name: string) => (await api<{ data: AdminCategory }>('/admin/categories', { method: 'POST', body: { name } })).data;
export const updateAdminCategory = async (id: string, name: string) => (await api<{ data: AdminCategory }>(`/admin/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: { name } })).data;
export const deleteAdminCategory = (id: string) => api(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const fetchAdminOrders = async (page = 1) => (await api<Page<AdminOrder>>(`/admin/orders?page=${page}`)).data;
export const fetchAdminCommissions = async () => (await api<{ data: AdminCommissions }>('/admin/commissions')).data;
export const updateAdminCommissionRate = async (rateBps: number) => (await api<{ data: { default_rate_bps: number } }>('/admin/commissions/rate', { method: 'PUT', body: { rate_bps: rateBps } })).data;
export const fetchAdminPayments = async (page = 1) => (await api<Page<AdminPayment>>(`/admin/payments?page=${page}`)).data;
