// Catálogo y Manejador de Autenticación de Colaboradores
// Persiste en Supabase PostgreSQL cuando está configurado (con respaldo en memoria local)

import { isSupabaseConfigured, supabaseFetch } from './supabaseRest'

export interface ColaboradorCredencial {
  nomina: string
  nombre: string
  usuario: string
  password: string // Contraseña o PIN asignado por el Administrador
  pin: string
  puesto: string
  depto: string
  jornada?: string
  genero: 'm' | 'f'
  huellaRegistrada: boolean
  huellaId?: string
  rostroRegistrado: boolean
  estado?: string
}

interface ColaboradorRow {
  nomina: string
  nombre: string
  usuario: string
  password: string
  pin: string
  puesto: string
  depto: string
  jornada: string
  genero: 'm' | 'f'
  huella_registrada: boolean
  huella_id?: string | null
  rostro_registrado: boolean
  estado: string
}

function mapRow(row: ColaboradorRow): ColaboradorCredencial {
  return {
    nomina: row.nomina,
    nombre: row.nombre,
    usuario: row.usuario,
    password: row.password,
    pin: row.pin,
    puesto: row.puesto,
    depto: row.depto,
    jornada: row.jornada,
    genero: row.genero === 'f' ? 'f' : 'm',
    huellaRegistrada: row.huella_registrada,
    huellaId: row.huella_id || undefined,
    rostroRegistrado: row.rostro_registrado,
    estado: row.estado,
  }
}

export const CATALOGO_COLABORADORES_INICIAL: ColaboradorCredencial[] = []
export const CATALOGO_COLABORADORES = CATALOGO_COLABORADORES_INICIAL

const globalStore = globalThis as unknown as {
  __altus_colaboradores__?: ColaboradorCredencial[]
}

if (!globalStore.__altus_colaboradores__) {
  globalStore.__altus_colaboradores__ = []
}

export async function obtenerColaboradores(): Promise<ColaboradorCredencial[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<ColaboradorRow[]>(
        'altus_colaboradores?select=*&order=creado_en.asc'
      )
      return rows.map(mapRow)
    } catch (e) {
      console.error('[Colaboradores] Error consultando Supabase:', e)
    }
  }

  if (!globalStore.__altus_colaboradores__) {
    globalStore.__altus_colaboradores__ = []
  }
  return globalStore.__altus_colaboradores__
}

export async function agregarColaborador(datos: {
  nomina?: string
  nombre: string
  puesto: string
  depto: string
  jornada?: string
  password?: string
  pin?: string
  genero?: 'm' | 'f'
  huellaRegistrada?: boolean
  huellaId?: string
}): Promise<ColaboradorCredencial> {
  const lista = await obtenerColaboradores()

  let nominaFinal = (datos.nomina || '').trim().toUpperCase()
  if (!nominaFinal) {
    nominaFinal = `EMP-${String(lista.length + 1).padStart(3, '0')}`
  }

  const passwordFinal = (datos.password || datos.pin || '1234').trim()

  const nuevo: ColaboradorCredencial = {
    nomina: nominaFinal,
    nombre: datos.nombre.trim(),
    usuario: nominaFinal.toLowerCase(),
    password: passwordFinal,
    pin: passwordFinal,
    puesto: datos.puesto.trim(),
    depto: datos.depto.trim(),
    jornada: datos.jornada || 'Diurna (8:00 - 17:00)',
    genero: datos.genero || 'm',
    huellaRegistrada: Boolean(datos.huellaRegistrada),
    huellaId: datos.huellaId?.trim() || undefined,
    rostroRegistrado: true,
    estado: 'Activo',
  }

  if (isSupabaseConfigured()) {
    const baseBody = {
      nomina: nuevo.nomina,
      nombre: nuevo.nombre,
      usuario: nuevo.usuario,
      password: nuevo.password,
      pin: nuevo.pin,
      puesto: nuevo.puesto,
      depto: nuevo.depto,
      jornada: nuevo.jornada,
      genero: nuevo.genero,
      huella_registrada: nuevo.huellaRegistrada,
      rostro_registrado: nuevo.rostroRegistrado,
      estado: nuevo.estado,
    }

    try {
      const rows = await supabaseFetch<ColaboradorRow[]>(
        'altus_colaboradores?on_conflict=nomina',
        {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: nuevo.huellaId ? { ...baseBody, huella_id: nuevo.huellaId } : baseBody,
        }
      )
      if (rows[0]) {
        return mapRow(rows[0])
      }
    } catch {
      const rows = await supabaseFetch<ColaboradorRow[]>(
        'altus_colaboradores?on_conflict=nomina',
        {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: baseBody,
        }
      )
      if (rows[0]) {
        return { ...mapRow(rows[0]), huellaId: nuevo.huellaId }
      }
    }
  }

  if (!globalStore.__altus_colaboradores__) {
    globalStore.__altus_colaboradores__ = []
  }
  const idx = globalStore.__altus_colaboradores__.findIndex(
    (c) => c.nomina.toUpperCase() === nominaFinal
  )
  if (idx >= 0) {
    globalStore.__altus_colaboradores__[idx] = nuevo
  } else {
    globalStore.__altus_colaboradores__.push(nuevo)
  }

  return nuevo
}

export async function autenticarColaborador(
  usuarioONomina: string,
  passwordOPin: string
): Promise<ColaboradorCredencial | null> {
  const query = (usuarioONomina || '').trim().toLowerCase()
  const pass = (passwordOPin || '').trim()

  if (!query || !pass) return null

  const lista = await obtenerColaboradores()

  const encontrado = lista.find((colab) => {
    const digitsColab = colab.nomina.toLowerCase().replace(/[^0-9]/g, '')
    const digitsQuery = query.replace(/[^0-9]/g, '')
    const coincideUsuario =
      colab.nomina.toLowerCase() === query ||
      colab.usuario.toLowerCase() === query ||
      colab.nombre.toLowerCase() === query ||
      (digitsQuery.length > 0 && digitsColab === digitsQuery)

    const coincidePass = colab.password === pass || colab.pin === pass
    return coincideUsuario && coincidePass
  })

  return encontrado || null
}

export async function buscarColaboradorPorHuella(
  huellaId: string
): Promise<ColaboradorCredencial | null> {
  const idClean = (huellaId || '').trim()
  if (!idClean) return null

  const lista = await obtenerColaboradores()
  const porId = lista.find((c) => c.huellaId && c.huellaId === idClean)
  if (porId) return porId

  return null
}

export async function buscarColaboradorPorPin(
  pinInput: string
): Promise<{ colaborador: ColaboradorCredencial | null; duplicado?: boolean }> {
  const pass = (pinInput || '').trim()
  if (!pass) return { colaborador: null }

  const lista = await obtenerColaboradores()
  const coincidencias = lista.filter((c) => c.pin === pass || c.password === pass)

  if (coincidencias.length === 1) {
    return { colaborador: coincidencias[0] }
  }
  if (coincidencias.length > 1) {
    return { colaborador: null, duplicado: true }
  }
  return { colaborador: null }
}
