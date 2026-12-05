import crypto from 'crypto'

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

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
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
]

const globalStore = globalThis as unknown as {
  __altus_admins__?: AdminCuenta[]
}

if (!globalStore.__altus_admins__) {
  globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
}

export function obtenerAdministradores(): Omit<AdminCuenta, 'passwordHash'>[] {
  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }
  return globalStore.__altus_admins__.map(({ passwordHash: _hash, ...rest }) => rest)
}

export function autenticarAdministrador(
  identificador: string,
  password: string
): Omit<AdminCuenta, 'passwordHash'> | null {
  const query = (identificador || '').trim().toLowerCase()
  const pass = (password || '').trim()
  if (!query || !pass) return null

  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }

  const hash = hashPassword(pass)
  const encontrado = globalStore.__altus_admins__.find(
    (a) =>
      a.activo &&
      (a.email.toLowerCase() === query || a.usuario.toLowerCase() === query) &&
      a.passwordHash === hash
  )

  if (!encontrado) return null
  const { passwordHash: _hash, ...sinHash } = encontrado
  return sinHash
}

export function registrarAdministrador(datos: {
  nombre: string
  email: string
  password: string
}): Omit<AdminCuenta, 'passwordHash'> {
  if (!globalStore.__altus_admins__) {
    globalStore.__altus_admins__ = [...ADMINISTRADORES_INICIALES]
  }

  const emailNorm = datos.email.trim().toLowerCase()
  const usuarioBase = emailNorm.split('@')[0] || emailNorm

  const nuevo: AdminCuenta = {
    id: `admin-${String(globalStore.__altus_admins__.length + 1).padStart(3, '0')}`,
    nombre: datos.nombre.trim(),
    usuario: usuarioBase,
    email: emailNorm,
    passwordHash: hashPassword(datos.password.trim()),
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
