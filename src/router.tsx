import { useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

type NavigateFn = (to: string) => void;

// Compatibilidade com a navegação do protótipo: `path` inclui a query string,
// `navigate` muda de página e faz scroll para o topo.
export function RouterProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useRouter(): { path: string; navigate: NavigateFn } {
  const location = useLocation();
  const navigate = useNavigate();
  const path = `${location.pathname}${location.search}`;
  return { path, navigate };
}

export function parseProductPath(path: string): string | null {
  const m = path.match(/^\/produto\/(.+)$/);
  return m ? m[1] : null;
}
