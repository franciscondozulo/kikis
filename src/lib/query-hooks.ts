import { useQuery } from '@tanstack/react-query';
import { fetchAddresses, fetchOrders, fetchProvinces, fetchCourierDeliveries } from '@/lib/orders-api';
export const ORDERS_KEY = ['orders'] as const;
export const ADDRESSES_KEY = ['addresses'] as const;
export const COURIER_DELIVERIES_KEY = ['courier-deliveries'] as const;
export const useAddresses = (enabled = true) => useQuery({ queryKey: ADDRESSES_KEY, queryFn: fetchAddresses, enabled, staleTime: 30_000 });
export const useOrders = (enabled = true) => useQuery({ queryKey: ORDERS_KEY, queryFn: () => fetchOrders(1), enabled, staleTime: 30_000 });
export const useProvinces = () => useQuery({ queryKey: ['provinces'], queryFn: fetchProvinces, staleTime: 86_400_000 });
export const useCourierDeliveries = (scope: 'available' | 'mine', enabled = true) =>
  useQuery({ queryKey: COURIER_DELIVERIES_KEY, queryFn: () => Promise.all([fetchCourierDeliveries('available'), fetchCourierDeliveries('mine')]).then(([available, mine]) => ({ available, mine })), enabled, refetchInterval: 30_000 });
