import { API_BASE_URL } from "@/lib/api/config"
import type { PaginationMeta } from "@/types/marketplace"

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 500) {
    super(message)
    this.status = status
  }
}

async function getJwt(): Promise<string> {
  const response = await fetch("/api/auth/token", { cache: "no-store" })
  if (!response.ok) {
    throw new ApiError("You need to sign in to continue.", 401)
  }
  const { token } = (await response.json()) as { token: string }
  return token
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getJwt()
  const headers = new Headers(options.headers)
  headers.set("Authorization", `Bearer ${token}`)
  if (options.body && !headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })
}

export async function publicFetch(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  })
}

export async function parseApiResponse<T>(res: Response): Promise<{
  data: T
  message: string
  meta?: PaginationMeta
}> {
  const json = (await res.json().catch(() => null)) as {
    success?: boolean
    data?: T
    message?: string
    meta?: PaginationMeta
  } | null

  if (!res.ok || !json?.success) {
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status)
  }

  return {
    data: json.data as T,
    message: json.message || "Success",
    meta: json.meta,
  }
}
