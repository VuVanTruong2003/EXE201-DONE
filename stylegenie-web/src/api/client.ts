export const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:5082";

async function handle<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    try { const err = JSON.parse(text); throw new Error(err?.message ?? text); }
    catch { throw new Error(text || res.statusText); }
  }
  if (!text) return {} as T;
  try { return JSON.parse(text) as T; } catch { return text as unknown as T; }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  return handle<T>(res);
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return handle<T>(res);
}

export async function apiRequest<T>(
    path: string,
    options?: { method?: string; body?: any; headers?: Record<string,string> }
): Promise<T> {
    const { method = "GET", body, headers } = options ?? {};
    const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers: { "Content-Type": "application/json", ...(headers ?? {}) },
        body: body ? JSON.stringify(body) : undefined,
    });
    return handle<T>(res);
}
