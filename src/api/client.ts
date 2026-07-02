import type { AuthPayload, PortfolioDocument, Runtime, Template, User } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  templates: () => request<Template[]>("/templates"),
  template: (id: string) => request<Template>(`/templates/${id}`),
  createUser: (payload: Required<AuthPayload>) =>
    request<User>("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: AuthPayload) =>
    request<User>("/users/login", {
      method: "POST",
      body: JSON.stringify({ email: payload.email, password: payload.password }),
    }),
  runtimes: (userId: string) => request<Runtime[]>(`/runtimes?user_id=${userId}`),
  runtime: (id: string) => request<Runtime>(`/runtimes/${id}`),
  createRuntime: (userId: string, templateId: string, document: PortfolioDocument) =>
    request<Runtime>("/runtimes", {
      method: "POST",
      body: JSON.stringify({ user_id: userId, template_id: templateId, document }),
    }),
  updateRuntime: (runtimeId: string, document: PortfolioDocument) =>
    request<Runtime>(`/runtimes/${runtimeId}`, {
      method: "PUT",
      body: JSON.stringify({ document, published: true }),
    }),
};
