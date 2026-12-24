import crypto from 'crypto'
import { isSupabaseConfigured, supabaseFetch } from './supabaseRest'

export interface AdminCuenta {
  id: string
  nombre: string
  usuario: string
  email: string
  passwordHash: string
  rol: 'SUPERADMIN'
  permisos: string[]
  activo: boolean
  creadoEn: string
}

interface AdminRow {
  id: string
  nombre: string
  usuario: string
  email: string
  password_hash: string
  rol: 'SUPERADMIN'
  permisos: string[]
  activo: boolean
  creado_en: string
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

function mapRow(row: AdminRow): Omit<AdminCuenta, 'passwordHash'> {
  return {
    id: row.id,
    nombre: row.nombre,
    usuario: row.usuario,
    email: row.email,
    rol: row.rol,
    permisos: Array.isArray(row.permisos) ? row.permisos : ['*'],
    activo: row.activo,
    creadoEn: row.creado_en,
  }
}

export const ADMINISTRADORES_INICIALES: AdminCuenta[] = [
  {
    id: 'admin-001',
    nombre: 'Ing. Castro',
    usuario: 'ing.castro',
    email: 'ing.castro@altus.mx',
    passwordHash: hashPassword('Castro2026!*'),
    rol: 'SUPERADMIN',
    permisos: ['*'],
    activo: true,
    creadoEn: '2026-12-05T09:00:00-06:00',
  },
  {
    id: 'admin-002',
    nombre: 'Melanie',
    usuario: 'melanie',
    email: 'melanie@altus.mx',
    passwordHash: hashPassword('Melanie2026!*'),
    rol: 'SUPERADMIN',
    permisos: ['*'],
    activo: true,
    creadoEn: '2026-12-05T09:00:00-06:00',
  },
  {
    id: 'admin-003',
    nombre: 'Hugo',
    usuario: 'hugo',
    email: 'hugo@altus.mx',
    passwordHash: hashPassword('Hugo2026!*'),
    rol: 'SUPERADMIN',
    permisos: ['*'],
    activo: true,
    creadoEn: '2026-12-05T09:00:00-06:00',
  },
  {
    id: 'admin-004',
    nombre: 'Administrador General',
    usuario: 'admin',
    email: 'admin@checadordigital.mx',
    passwordHash: hashPassword('Admin2026!*'),
    rol: 'SUPERADMIN',
    permisos: ['*'],
    activo: true,
    creadoEn: '2026-12-23T23:52:00-06:00',
  },
]

const globalStore = globalThis as unknown as {
  __altus_admins__?: AdminCuenta[]
}

if (!globalStore.__altus_admins__) {
  globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
}

export async function obtenerAdministradores(): Promise<Omit<AdminCuenta, 'passwordHash'>[]> {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<AdminRow[]>(
        'altus_administradores?select=id,nombre,usuario,email,rol,permisos,activo,creado_en&order=id.asc'
      )
      if (rows.length > 0) {
        return rows.map(mapRow)
      }
    } catch (e) {
      console.error('[Admins] Error consultando Supabase, usando respaldo local:', e)
    }
  }

  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }
  return globalStore.__altus_admins__.map(({ passwordHash: _hash, ...rest }) => rest)
}

export async function autenticarAdministrador(
  identificador: string,
  password: string
): Promise<Omit<AdminCuenta, 'passwordHash'> | null> {
  const query = (identificador || '').trim().toLowerCase()
  const pass = (password || '').trim()
  if (!query || !pass) return null

  const hash = hashPassword(pass)

  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseFetch<AdminRow[]>(
        `altus_administradores?activo=eq.true&password_hash=eq.${encodeURIComponent(hash)}&select=*`
      )
      const encontradoDb = rows.find(
        (a) =>
          a.email.toLowerCase() === query ||
          a.usuario.toLowerCase() === query ||
          a.nombre.toLowerCase() === query
      )
      if (encontradoDb) {
        return mapRow(encontradoDb)
      }
    } catch (e) {
      console.error('[Admins] Error autenticando en Supabase, verificando respaldo:', e)
    }
  }

  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }

  const encontrado = globalStore.__altus_admins__.find(
    (a) =>
      a.activo &&
      (a.email.toLowerCase() === query ||
        a.usuario.toLowerCase() === query ||
        a.nombre.toLowerCase() === query) &&
      a.passwordHash === hash
  )

  if (!encontrado) return null
  const { passwordHash: _hash, ...sinHash } = encontrado
  return sinHash
}

export async function registrarAdministrador(datos: {
  nombre: string
  email: string
  password: string
}): Promise<Omit<AdminCuenta, 'passwordHash'>> {
  const emailNorm = datos.email.trim().toLowerCase()
  const usuarioBase = emailNorm.split('@')[0] || emailNorm
  const passwordHash = hashPassword(datos.password.trim())

  if (isSupabaseConfigured()) {
    const id = `admin-${Date.now()}`
    const rows = await supabaseFetch<AdminRow[]>(
      'altus_administradores?on_conflict=email',
      {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=representation',
        body: {
          id,
          nombre: datos.nombre.trim(),
          usuario: usuarioBase,
          email: emailNorm,
          password_hash: passwordHash,
          rol: 'SUPERADMIN',
          permisos: ['*'],
          activo: true,
        },
      }
    )
    if (rows[0]) {
      return mapRow(rows[0])
    }
  }

  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }

  const nuevo: AdminCuenta = {
    id: `admin-${String(globalStore.__altus_admins__.length + 1).padStart(3, '0')}`,
    nombre: datos.nombre.trim(),
    usuario: usuarioBase,
    email: emailNorm,
    passwordHash,
    rol: 'SUPERADMIN',
    permisos: ['*'],
    activo: true,
    creadoEn: new Date().toISOString(),
  }

  const idx = globalStore.__altus_admins__.findIndex((a) => a.email.toLowerCase() === emailNorm)
  if (idx >= 0) {
    globalStore.__altus_admins__[idx] = nuevo
  } else {
    globalStore.__altus_admins__.push(nuevo)
  }

  const { passwordHash: _hash, ...sinHash } = nuevo
  return sinHash
}
