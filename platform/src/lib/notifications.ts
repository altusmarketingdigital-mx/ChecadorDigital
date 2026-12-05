import { generarAvatarBiometrico } from "./avatarHelper"

// Almacén en memoria global para Notificaciones de Asistencia en Tiempo Real
export interface UbicacionRegistro {
  lat: number
  lng: number
  precision?: number
  mapaUrl: string
  direccionAprox?: string
}

export interface NotificacionAsistencia {
  id: string
  nomina: string
  nombre: string
  tipoRegistro: "ENTRADA" | "SALIDA" | "INICIO_PAUSA" | "FIN_PAUSA" | string
  hora: string
  fecha: string
  timestamp: number
  leido: boolean
  foto?: string // Fotografía capturada al momento del registro (Base64 JPEG o SVG autónomo)
  ubicacion?: UbicacionRegistro // Geolocalización satelital (GPS + Google Maps)
}

// Sistema restablecido: inicia sin notificaciones de prueba
const notificacionesIniciales: NotificacionAsistencia[] = []

// Usamos globalThis para persistir entre recargas del runtime de Next.js en el servidor
const globalStore = globalThis as unknown as {
  __altus_notificaciones__?: NotificacionAsistencia[]
}

if (!globalStore.__altus_notificaciones__) {
  globalStore.__altus_notificaciones__ = notificacionesIniciales
}

export function obtenerNotificaciones(): NotificacionAsistencia[] {
  return globalStore.__altus_notificaciones__ || []
}

export function agregarNotificacion(datos: {
  nomina: string
  nombre: string
  tipoRegistro: string
  hora?: string
  fecha?: string
  foto?: string
  ubicacion?: UbicacionRegistro
}): NotificacionAsistencia {
  const now = new Date()
  const horaFormateada =
    datos.hora ||
    now.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    })
  const fechaFormateada = datos.fecha || now.toLocaleDateString("es-MX")

  const nueva: NotificacionAsistencia = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    nomina: datos.nomina || "EMP-000",
    nombre: datos.nombre || "Empleado",
    tipoRegistro: datos.tipoRegistro,
    hora: horaFormateada,
    fecha: fechaFormateada,
    timestamp: now.getTime(),
    leido: false,
    foto:
      typeof datos.foto === "string" && datos.foto.trim().length > 20
        ? datos.foto
        : generarAvatarBiometrico(datos.nombre || "Empleado", datos.nomina || "EMP-000"),
    ubicacion: datos.ubicacion,
  }

  if (!globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__ = []
  }

  // Insertar al inicio de la lista (más reciente primero) y limitar a las últimas 100
  globalStore.__altus_notificaciones__.unshift(nueva)
  if (globalStore.__altus_notificaciones__.length > 100) {
    globalStore.__altus_notificaciones__ = globalStore.__altus_notificaciones__.slice(0, 100)
  }

  return nueva
}

export function marcarTodasComoLeidas(): void {
  if (globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__.forEach((n) => {
      n.leido = true
    })
  }
}

export function limpiarNotificaciones(): void {
  if (globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__ = []
  }
}
