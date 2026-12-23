import { generarAvatarBiometrico } from './avatarHelper'
import { isSupabaseConfigured, supabaseFetch } from './supabaseRest'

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
  tipoRegistro: 'ENTRADA' | 'SALIDA' | 'INICIO_PAUSA' | 'FIN_PAUSA' | string
  hora: string
  fecha: string
  timestamp: number
  leido: boolean
  foto?: string
  ubicacion?: UbicacionRegistro
}

interface NotificacionRow {
  id: string
  nomina: string
  nombre: string
  tipo_registro: string
  hora: string
  fecha: string
  timestamp: number
  leido: boolean
  foto?: string | null
  ubicacion?: UbicacionRegistro | null
}

function mapRow(row: NotificacionRow): NotificacionAsistencia {
  return {
    id: row.id,
    nomina: row.nomina,
    nombre: row.nombre,
    tipoRegistro: row.tipo_registro,
    hora: row.hora,
    fecha: row.fecha,
    timestamp: Number(row.timestamp),
    leido: row.leido,
    foto: row.foto || undefined,
    ubicacion: row.ubicacion || undefined,
  }
}

const notificacionesIniciales: NotificacionAsistencia[] = []

const globalStore = globalThis as unknown as {
  __altus_notificaciones__?: NotificacionAsistencia[]
}

if (!globalStore.__altus_notificaciones__) {
  globalStore.__altus_notificaciones__ = notificacionesIniciales
}

export async function obtenerNotificaciones(): Promise<NotificacionAsistencia[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<NotificacionRow[]>(
        'altus_notificaciones?select=*&order=timestamp.desc&limit=100'
      )
      return rows.map(mapRow)
    } catch (e) {
      console.error('[Notificaciones] Error consultando Supabase:', e)
    }
  }
  return globalStore.__altus_notificaciones__ || []
}

export async function agregarNotificacion(datos: {
  nomina: string
  nombre: string
  tipoRegistro: string
  hora?: string
  fecha?: string
  foto?: string
  ubicacion?: UbicacionRegistro
}): Promise<NotificacionAsistencia> {
  const now = new Date()
  const horaFormateada =
    datos.hora ||
    now.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  const fechaFormateada = datos.fecha || now.toLocaleDateString('es-MX')

  const nueva: NotificacionAsistencia = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    nomina: datos.nomina || 'EMP-000',
    nombre: datos.nombre || 'Empleado',
    tipoRegistro: datos.tipoRegistro,
    hora: horaFormateada,
    fecha: fechaFormateada,
    timestamp: now.getTime(),
    leido: false,
    foto:
      typeof datos.foto === 'string' && datos.foto.trim().length > 20
        ? datos.foto
        : generarAvatarBiometrico(datos.nombre || 'Empleado', datos.nomina || 'EMP-000'),
    ubicacion: datos.ubicacion,
  }

  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<NotificacionRow[]>('altus_notificaciones', {
        method: 'POST',
        prefer: 'return=representation',
        body: {
          id: nueva.id,
          nomina: nueva.nomina,
          nombre: nueva.nombre,
          tipo_registro: nueva.tipoRegistro,
          hora: nueva.hora,
          fecha: nueva.fecha,
          timestamp: nueva.timestamp,
          leido: nueva.leido,
          foto: nueva.foto || null,
          ubicacion: nueva.ubicacion || null,
        },
      })
      if (rows[0]) {
        return mapRow(rows[0])
      }
    } catch (e) {
      console.error('[Notificaciones] Error guardando en Supabase:', e)
    }
  }

  if (!globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__ = []
  }

  globalStore.__altus_notificaciones__.unshift(nueva)
  if (globalStore.__altus_notificaciones__.length > 100) {
    globalStore.__altus_notificaciones__ = globalStore.__altus_notificaciones__.slice(0, 100)
  }

  return nueva
}

export async function marcarTodasComoLeidas(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabaseFetch('altus_notificaciones?leido=eq.false', {
        method: 'PATCH',
        body: { leido: true },
      })
      return
    } catch (e) {
      console.error('[Notificaciones] Error marcando leídas en Supabase:', e)
    }
  }

  if (globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__.forEach((n) => {
      n.leido = true
    })
  }
}

export async function limpiarNotificaciones(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabaseFetch('altus_notificaciones?id=neq.', {
        method: 'DELETE',
      })
      return
    } catch (e) {
      console.error('[Notificaciones] Error limpiando en Supabase:', e)
    }
  }

  if (globalStore.__altus_notificaciones__) {
    globalStore.__altus_notificaciones__ = []
  }
}
