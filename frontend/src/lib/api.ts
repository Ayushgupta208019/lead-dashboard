import type { ApiResponse, AuthResponse, Lead, LeadFilters, LeadPayload, User } from "../types/api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
const TOKEN_KEY = "smart-leads-token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

const parseJson = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const payload = (await response.json()) as ApiResponse<T>;
  if (!response.ok) {
    throw new ApiClientError(payload.message || "Request failed", response.status);
  }
  return payload;
};

const request = async <T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> => {
  const token = tokenStore.get();
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  return parseJson<T>(response);
};

const buildLeadQuery = (filters: LeadFilters, includePage = true): string => {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.source) params.set("source", filters.source);
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  params.set("sort", filters.sort);
  if (includePage) params.set("page", String(filters.page));
  return params.toString();
};

export const api = {
  register: (payload: { name: string; email: string; password: string; role: "admin" | "sales" }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  me: () => request<{ user: User }>("/auth/me"),

  listLeads: (filters: LeadFilters) =>
    request<{ leads: Lead[] }>(`/leads?${buildLeadQuery(filters)}`),

  getLead: (id: string) => request<{ lead: Lead }>(`/leads/${id}`),

  createLead: (payload: LeadPayload) =>
    request<{ lead: Lead }>("/leads", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  updateLead: (id: string, payload: Partial<LeadPayload>) =>
    request<{ lead: Lead }>(`/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),

  deleteLead: (id: string) =>
    request<never>(`/leads/${id}`, {
      method: "DELETE"
    }),

  exportLeads: async (filters: LeadFilters): Promise<Blob> => {
    const token = tokenStore.get();
    const response = await fetch(`${API_URL}/leads/export?${buildLeadQuery(filters, false)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (!response.ok) {
      const payload = (await response.json()) as ApiResponse<never>;
      throw new ApiClientError(payload.message || "Export failed", response.status);
    }

    return response.blob();
  }
};

export { ApiClientError };

