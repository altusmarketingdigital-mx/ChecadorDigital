"use client"
import { useEffect, useState, useCallback, useRef } from "react"
import { RefreshCw, X, Sparkles } from "lucide-react"

const VERSION_STORAGE_KEY = "altus_installed_app_version"
const CHECK_INTERVAL_MS = 60 * 1000 // Revisar cada 60 segundos mientras la app está abierta
const VAPID_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
  "BE25dPXFzn5rbcCwKf-x3rbGj7IybFTD6OSM-X2br-58XRP5qPSSLBPNkqfOFT7YRNhsbQbtt55T8nDlpM0o3dM"

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function AppUpdateNotifier() {
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [nuevaVersion, setNuevaVersion] = useState<string | null>(null)
  const [actualizando, setActualizando] = useState(false)
  const waitingWorkerRef = useRef<ServiceWorker | null>(null)
  const notifiedVersionRef = useRef<string | null>(null)

  const mostrarNotificacionSistema = useCallback(async (version: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return
    if (Notification.permission !== "granted") return
    if (notifiedVersionRef.current === version) return
    notifiedVersionRef.current = version

    const titulo = "Actualización disponible — ALTUS Checador"
    const opciones: NotificationOptions = {
      body: `Hay una nueva versión lista (${version}). Toca para actualizar tu app.`,
      icon: "/logo-altus.jpg",
      badge: "/logo-altus.jpg",
      tag: "altus-app-update",
    }

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration()
        if (reg) {
          await reg.showNotification(titulo, opciones)
          return
        }
      }
      new Notification(titulo, opciones)
    } catch {
      // Ignorar si el navegador bloquea notificaciones en primer plano
    }
  }, [])

  const verificarVersionServidor = useCallback(async () => {
    try {
      const res = await fetch(`/api/version?t=${Date.now()}`, { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      const serverVersion = String(data.version || "")
      if (!serverVersion) return

      const localVersion = localStorage.getItem(VERSION_STORAGE_KEY)
      if (!localVersion) {
        localStorage.setItem(VERSION_STORAGE_KEY, serverVersion)
        return
      }

      if (localVersion !== serverVersion) {
        setNuevaVersion(serverVersion)
        setUpdateAvailable(true)
        mostrarNotificacionSistema(serverVersion)
      }
    } catch {
      // Ignorar errores temporales de red
    }
  }, [mostrarNotificacionSistema])

  useEffect(() => {
    if (typeof window === "undefined") return

    // 1. Verificar versión inicial y periódicamente
    verificarVersionServidor()
    const interval = setInterval(verificarVersionServidor, CHECK_INTERVAL_MS)

    // 2. Revisar al volver a abrir / enfocar la app instalada
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        verificarVersionServidor()
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {})
        }
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("focus", onVisibility)

    // 3. Escuchar actualizaciones del Service Worker y asegurar suscripción Push en segundo plano
    let swMessageHandler: ((event: MessageEvent) => void) | null = null
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then(async (reg) => {
        if (!reg) return

        // Si el usuario ya concedió permiso de notificaciones, asegurar suscripción Web Push para avisos con app cerrada
        if ("Notification" in window && Notification.permission === "granted" && "PushManager" in window) {
          try {
            let sub = await reg.pushManager.getSubscription()
            if (!sub) {
              sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
              })
            }
            if (sub) {
              fetch("/api/push/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(sub),
              }).catch(() => {})
            }
          } catch {
            // Ignorar si PushManager no está disponible
          }
        }

        if (reg.waiting) {
          waitingWorkerRef.current = reg.waiting
          setUpdateAvailable(true)
        }
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing
          if (!newWorker) return
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              waitingWorkerRef.current = newWorker
              setUpdateAvailable(true)
              mostrarNotificacionSistema(nuevaVersion || "nueva")
            }
          })
        })
      }).catch(() => {})

      swMessageHandler = (event: MessageEvent) => {
        if (event.data && event.data.type === "SW_UPDATED") {
          setUpdateAvailable(true)
          mostrarNotificacionSistema(nuevaVersion || "nueva")
        }
      }
      navigator.serviceWorker.addEventListener("message", swMessageHandler)
    }

    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("focus", onVisibility)
      if (swMessageHandler && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", swMessageHandler)
      }
    }
  }, [verificarVersionServidor, mostrarNotificacionSistema, nuevaVersion])

  const aplicarActualizacion = async () => {
    setActualizando(true)
    try {
      if (nuevaVersion) {
        localStorage.setItem(VERSION_STORAGE_KEY, nuevaVersion)
      }
      if ("caches" in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map((k) => caches.delete(k)))
      }
      if (waitingWorkerRef.current) {
        waitingWorkerRef.current.postMessage({ type: "SKIP_WAITING" })
      }
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration()
        await reg?.update()
      }
    } catch {
      // Continuar con recarga
    }
    window.location.reload()
  }

  if (!updateAvailable) return null

  return (
    <div className="fixed top-4 inset-x-0 z-50 px-4 flex justify-center pointer-events-none">
      <div className="bg-[#142238] border-2 border-[#D95A3F] text-white rounded-2xl shadow-2xl p-4 max-w-md w-full pointer-events-auto flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#D95A3F]/20 border border-[#D95A3F]/40 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-[#D95A3F]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#D95A3F]">
            Actualización disponible {nuevaVersion ? `• v${nuevaVersion}` : ""}
          </p>
          <p className="text-xs text-slate-200 mt-0.5">
            Hay mejoras listas en ALTUS Checador. Actualiza para aplicar los cambios.
          </p>
        </div>
        <button
          onClick={aplicarActualizacion}
          disabled={actualizando}
          className="px-3 py-2 bg-[#D95A3F] hover:bg-[#C24C33] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-md transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${actualizando ? "animate-spin" : ""}`} />
          {actualizando ? "Actualizando..." : "Actualizar"}
        </button>
        <button
          onClick={() => setUpdateAvailable(false)}
          className="text-slate-400 hover:text-white p-1 rounded-lg"
          aria-label="Cerrar aviso de actualización"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
