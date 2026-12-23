// Cliente REST ligero para Supabase PostgREST (compatible con Vercel Serverless)

function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).replace(/\/+$/, "")
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim()

  return { url, serviceKey }
}

export function isSupabaseConfigured(): boolean {
  const { url, serviceKey } = getSupabaseConfig()
  return Boolean(url && serviceKey)
}

export async function supabaseFetch<T = unknown>(
  pathWithQuery: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE"
    body?: unknown
    prefer?: string
  } = {}
): Promise<T> {
  const { url, serviceKey } = getSupabaseConfig()
  if (!url || !serviceKey) {
    throw new Error("Supabase no configurado en variables de entorno")
  }

  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  }

  if (options.prefer) {
    headers.Prefer = options.prefer
  }

  const res = await fetch(`${url}/rest/v1/${pathWithQuery}`, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Supabase REST error ${res.status}: ${errText}`)
  }

  const text = await res.text()
  if (!text) return [] as unknown as T
  return JSON.parse(text) as T
}
