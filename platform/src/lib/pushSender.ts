import webpush from "web-push"
import { isSupabaseConfigured, supabaseFetch } from "./supabaseRest"

// Claves VAPID oficiales para el estándar RFC 8292 / Apple APNs Web Push
export const VAPID_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
  "BE25dPXFzn5rbcCwKf-x3rbGj7IybFTD6OSM-X2br-58XRP5qPSSLBPNkqfOFT7YRNhsbQbtt55T8nDlpM0o3dM"

export const VAPID_PRIVATE_KEY =
  process.env.VAPID_PRIVATE_KEY ||
  "L-hgihc8CuwHXQPD11Qs39KnylF6OL-TkLoa2dpGQ9s"

export const VAPID_SUBJECT =
  process.env.VAPID_SUBJECT || "mailto:soporte@checadordigital.mx"

try {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)
} catch (e) {
  console.log("Error inicializando VAPID en webpush:", e)
}

export interface PushPayload {
  title: string
  body: string
  type?: string
  tag?: string
  nomina?: string
  nombre?: string
  tipoRegistro?: string
  hora?: string
  url?: string
  foto?: string
  mapaUrl?: string
  lat?: number
  lng?: number
}

interface PushSubRow {
  endpoint: string
  subscription: webpush.PushSubscription
}

const globalStore = globalThis as unknown as {
  __altus_push_subscriptions__?: webpush.PushSubscription[]
}

if (!globalStore.__altus_push_subscriptions__) {
  globalStore.__altus_push_subscriptions__ = []
}

async function obtenerSuscripciones(): Promise<webpush.PushSubscription[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<PushSubRow[]>(
        "altus_push_subscriptions?select=endpoint,subscription"
      )
      return rows.map((r) => r.subscription).filter((s) => Boolean(s?.endpoint))
    } catch (e) {
      console.error("[Push] Error consultando suscripciones en Supabase:", e)
    }
  }
  return globalStore.__altus_push_subscriptions__ || []
}

export async function guardarSuscripcion(sub: webpush.PushSubscription): Promise<boolean> {
  if (!globalStore.__altus_push_subscriptions__) {
    globalStore.__altus_push_subscriptions__ = []
  }

  const yaEnMemoria = globalStore.__altus_push_subscriptions__.some(
    (s) => s.endpoint === sub.endpoint
  )

  if (isSupabaseConfigured()) {
    try {
      const existentes = await supabaseFetch<PushSubRow[]>(
        `altus_push_subscriptions?endpoint=eq.${encodeURIComponent(sub.endpoint)}&select=endpoint`
      )
      const esNueva = existentes.length === 0

      await supabaseFetch("altus_push_subscriptions?on_conflict=endpoint", {
        method: "POST",
        prefer: "resolution=merge-duplicates",
        body: {
          endpoint: sub.endpoint,
          subscription: sub,
        },
      })

      if (!yaEnMemoria) {
        globalStore.__altus_push_subscriptions__.push(sub)
      }
      return esNueva
    } catch (e) {
      console.error("[Push] Error guardando suscripción en Supabase:", e)
    }
  }

  if (!yaEnMemoria) {
    globalStore.__altus_push_subscriptions__.push(sub)
    return true
  }

  return false
}

export async function obtenerTotalSuscripciones(): Promise<number> {
  const subs = await obtenerSuscripciones()
  return subs.length
}

export async function enviarPushATodos(
  payload: PushPayload
): Promise<{ exitosos: number; fallidos: number; total: number }> {
  const suscripciones = await obtenerSuscripciones()
  if (suscripciones.length === 0) {
    console.log("[Push] No hay dispositivos suscritos para push.")
    return { exitosos: 0, fallidos: 0, total: 0 }
  }

  const imagenUrl = payload.foto && payload.foto.startsWith("http") ? payload.foto : undefined

  const payloadString = JSON.stringify({
    title: payload.title || "ALTUS Checador",
    body: payload.body,
    type: payload.type || "ASISTENCIA",
    tag: payload.tag,
    nomina: payload.nomina,
    nombre: payload.nombre,
    tipoRegistro: payload.tipoRegistro,
    hora: payload.hora,
    url: payload.mapaUrl || payload.url || "/dashboard",
    mapaUrl: payload.mapaUrl,
    image: imagenUrl,
  })

  let exitosos = 0
  let fallidos = 0
  const suscripcionesValidas: webpush.PushSubscription[] = []

  for (const sub of suscripciones) {
    try {
      await webpush.sendNotification(sub, payloadString, {
        TTL: 60 * 60 * 24,
        urgency: "high",
      })
      exitosos++
      suscripcionesValidas.push(sub)
    } catch (err: unknown) {
      fallidos++
      const statusCode = (err as { statusCode?: number })?.statusCode
      console.log(`[Push] Error enviando a ${sub.endpoint.slice(0, 40)}... Status: ${statusCode}`)

      if (statusCode === 410 || statusCode === 404) {
        if (isSupabaseConfigured()) {
          supabaseFetch(
            `altus_push_subscriptions?endpoint=eq.${encodeURIComponent(sub.endpoint)}`,
            { method: "DELETE" }
          ).catch(() => {})
        }
      } else {
        suscripcionesValidas.push(sub)
      }
    }
  }

  globalStore.__altus_push_subscriptions__ = suscripcionesValidas

  return {
    exitosos,
    fallidos,
    total: suscripciones.length,
  }
}
