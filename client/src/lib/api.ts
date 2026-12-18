const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080"

export type Channel = { channelId: string; webhookId: string; name: string }

export async function api<T>(path: string, method = "GET", body?: unknown) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error("Could not reach the server")
  })
  const result: { message: string; data?: T } = await res.json()
  if (!res.ok) throw new Error(result.message)
  return result
}
