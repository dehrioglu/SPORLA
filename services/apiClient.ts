import { getCurrentAccessToken } from "@/services/sessionToken";

type ApiClientOptions = {
  token?: string;
  headers?: HeadersInit;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

export async function apiClient<T>(
  path: string,
  options: RequestInit & ApiClientOptions = {}
): Promise<T> {
  const { token, headers, ...init } = options;
  const accessToken = token ?? (await getCurrentAccessToken());
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers
    }
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "SPORLA API istegi basarisiz oldu.");
  }

  return response.json() as Promise<T>;
}
