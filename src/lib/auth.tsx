import { createContext, useCallback, useContext, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { api, ApiError } from '@/lib/api';
export type User = { id: string; name: string; email: string; phone: string | null; role: 'customer' | 'courier' | 'support' | 'admin' | 'seller'; email_verified: boolean; locale: string; created_at: string | null };
export type RegisterInput = { name: string; email: string; phone?: string; password: string; password_confirmation: string };
type AuthContextValue = { user: User | null; status: 'loading' | 'authenticated' | 'guest'; login: (input: { email: string; password: string; remember?: boolean }) => Promise<User>; register: (input: RegisterInput) => Promise<User>; logout: () => Promise<void>; updateProfile: (input: { name?: string; phone?: string | null }) => Promise<User>; changePassword: (input: { current_password: string; password: string; password_confirmation: string }) => Promise<void>; resendVerification: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);
export const ME_KEY = ['me'] as const;
export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const me = useQuery({ queryKey: ME_KEY, queryFn: async () => { try { return (await api<{ data: User }>('/me')).data; } catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error; } }, retry: false, staleTime: 300_000, refetchOnWindowFocus: false });
  const user = me.data ?? null;
  const login = useCallback(async (input: { email: string; password: string; remember?: boolean }) => { const data = (await api<{ data: User }>('/auth/login', { method: 'POST', body: input })).data; client.setQueryData(ME_KEY, data); return data; }, [client]);
  const register = useCallback(async (input: RegisterInput) => { const data = (await api<{ data: User }>('/auth/register', { method: 'POST', body: input })).data; client.setQueryData(ME_KEY, data); return data; }, [client]);
  const logout = useCallback(async () => { await api('/auth/logout', { method: 'POST' }); client.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] }); client.setQueryData(ME_KEY, null); }, [client]);
  const updateProfile = useCallback(async (input: { name?: string; phone?: string | null }) => { const data = (await api<{ data: User }>('/me', { method: 'PATCH', body: input })).data; client.setQueryData(ME_KEY, data); return data; }, [client]);
  const changePassword = useCallback(async (input: { current_password: string; password: string; password_confirmation: string }) => { await api('/me/password', { method: 'PUT', body: input }); }, []);
  const resendVerification = useCallback(async () => { await api('/auth/email/verification-notification', { method: 'POST' }); }, []);
  const value = useMemo<AuthContextValue>(() => ({ user, status: me.isPending ? 'loading' : user ? 'authenticated' : 'guest', login, register, logout, updateProfile, changePassword, resendVerification }), [user, me.isPending, login, register, logout, updateProfile, changePassword, resendVerification]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue { const value = useContext(AuthContext); if (!value) throw new Error('useAuth deve ser usado dentro de AuthProvider'); return value; }
