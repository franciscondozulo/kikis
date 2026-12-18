const rawApiUrl = 'https://api.kikis.ao';
export const API_URL = (rawApiUrl ?? 'http://localhost:8000').replace(/\/$/, '');

export type ProblemDetails = {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  errors?: Record<string, string[]>;
  request_id?: string | null;
};

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetails;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
    this.status = problem.status;
    this.problem = problem;
  }

  fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.problem.errors ?? {}).flatMap(([field, messages]) =>
        messages[0] ? [[field, messages[0]]] : [],
      ),
    );
  }
}

function xsrfToken(): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : '';
}

let csrfRequest: Promise<void> | null = null;
async function fetchCsrfCookie(): Promise<void> {
  csrfRequest ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
      if (!res.ok) throw new ApiError({ title: 'Erro no pedido', status: res.status });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError({ title: 'Sem ligação ao servidor', status: 0, detail: 'Não foi possível contactar o servidor. Tente novamente.' });
    }
  })().finally(() => { csrfRequest = null; });
  await csrfRequest;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
};

async function parseProblem(response: Response): Promise<ProblemDetails> {
  try {
    const data = (await response.json()) as Partial<ProblemDetails>;
    return { title: data.title ?? 'Erro no pedido', status: data.status ?? response.status, detail: data.detail, errors: data.errors, request_id: data.request_id };
  } catch {
    return { title: response.status === 0 ? 'Sem ligação ao servidor' : 'Erro no pedido', status: response.status };
  }
}

export async function api<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const isWrite = method !== 'GET';
  if (isWrite && !xsrfToken()) await fetchCsrfCookie();

  async function send(): Promise<Response> {
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (isWrite) headers['X-XSRF-TOKEN'] = xsrfToken();
    try {
      return await fetch(`${API_URL}/api/v1${path}`, {
        method,
        credentials: 'include',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: options.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw new ApiError({ title: 'Sem ligação ao servidor', status: 0, detail: 'Não foi possível contactar o servidor. Tente novamente.' });
    }
  }

  let response = await send();
  if (response.status === 419 && isWrite) {
    await fetchCsrfCookie();
    response = await send();
  }
  if (!response.ok) throw new ApiError(await parseProblem(response));
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
