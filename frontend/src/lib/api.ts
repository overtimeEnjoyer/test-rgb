import { Client, ClientsResponse, Deal, DealStatus } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

type RequestOptions = {
  body?: unknown;
  signal?: AbortSignal;
};

async function request<T>(
  path: string,
  method: HttpMethod = 'GET',
  options: RequestOptions = {},
): Promise<T> {
  const { body, signal } = options;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const payload = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(payload.message)) {
        message = payload.message.join(', ');
      } else if (payload.message) {
        message = payload.message;
      }
    } catch {}
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getClients(page = 1, limit = 10) {
  return request<ClientsResponse>(`/clients?page=${page}&limit=${limit}`);
}

export function createClient(payload: Pick<Client, 'name' | 'email' | 'phone'>) {
  return request<Client>('/clients', 'POST', { body: payload });
}

export function updateClient(
  id: string,
  payload: Partial<Pick<Client, 'name' | 'email' | 'phone'>>,
) {
  return request<Client>(`/clients/${id}`, 'PATCH', { body: payload });
}

export function deleteClient(id: string) {
  return request<void>(`/clients/${id}`, 'DELETE');
}

export function getDeals(filters: { status?: DealStatus; clientId?: string }, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filters.status) {
    params.set('status', filters.status);
  }
  if (filters.clientId) {
    params.set('clientId', filters.clientId);
  }
  const query = params.toString();
  return request<Deal[]>(`/deals${query ? `?${query}` : ''}`, 'GET', { signal });
}

export function createDeal(payload: {
  title: string;
  amount: number;
  status: DealStatus;
  clientId: string;
}) {
  return request<Deal>('/deals', 'POST', { body: payload });
}

export function updateDeal(
  id: string,
  payload: Partial<Pick<Deal, 'title' | 'amount' | 'status' | 'clientId'>>,
) {
  return request<Deal>(`/deals/${id}`, 'PATCH', { body: payload });
}

export function deleteDeal(id: string) {
  return request<void>(`/deals/${id}`, 'DELETE');
}
