-- ====================================================================
-- TABLAS DE PERSISTENCIA PARA ALTUS CHECADOR DIGITAL (SUPABASE)
-- Proyecto: Checador-Digital-SaaS
-- Ejecutar en: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ====================================================================

-- 1. TABLA DE ADMINISTRADORES COMPLETOS (SUPERADMIN)
CREATE TABLE IF NOT EXISTS public.altus_administradores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'SUPERADMIN',
  permisos JSONB NOT NULL DEFAULT '["*"]'::jsonb,
  activo BOOLEAN NOT NULL DEFAULT true,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.altus_administradores ENABLE ROW LEVEL SECURITY;

-- 2. TABLA DE COLABORADORES (EMPLEADOS REALES)
CREATE TABLE IF NOT EXISTS public.altus_colaboradores (
  nomina TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  usuario TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  pin TEXT NOT NULL,
  puesto TEXT NOT NULL,
  depto TEXT NOT NULL,
  jornada TEXT NOT NULL DEFAULT 'Diurna (8:00 - 17:00)',
  genero TEXT NOT NULL DEFAULT 'm',
  huella_registrada BOOLEAN NOT NULL DEFAULT true,
  huella_id TEXT,
  rostro_registrado BOOLEAN NOT NULL DEFAULT true,
  estado TEXT NOT NULL DEFAULT 'Activo',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.altus_colaboradores ENABLE ROW LEVEL SECURITY;

-- 3. TABLA DE NOTIFICACIONES Y CHECADAS EN TIEMPO REAL
CREATE TABLE IF NOT EXISTS public.altus_notificaciones (
  id TEXT PRIMARY KEY,
  nomina TEXT NOT NULL,
  nombre TEXT NOT NULL,
  tipo_registro TEXT NOT NULL,
  hora TEXT NOT NULL,
  fecha TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  leido BOOLEAN NOT NULL DEFAULT false,
  foto TEXT,
  ubicacion JSONB,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_altus_notif_timestamp
  ON public.altus_notificaciones (timestamp DESC);

ALTER TABLE public.altus_notificaciones ENABLE ROW LEVEL SECURITY;

-- 4. TABLA DE SUSCRIPCIONES WEB PUSH (PARA NOTIFICACIONES CON APP CERRADA)
CREATE TABLE IF NOT EXISTS public.altus_push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  subscription JSONB NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.altus_push_subscriptions ENABLE ROW LEVEL SECURITY;

-- 5. INSERTAR LAS 3 CUENTAS DE ADMINISTRADOR COMPLETO (Ing. Castro, Melanie, Hugo)
-- Hashes SHA-256 de:
--   Castro2026!*  -> 934b1963c27f78602d93797a26546c49608d02581d4f6a468fb98df43547b437 (se calcula con pgcrypto abajo para exactitud)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO public.altus_administradores (id, nombre, usuario, email, password_hash, rol, permisos, activo)
VALUES
  ('admin-001', 'Ing. Castro', 'ing.castro', 'ing.castro@altus.mx', encode(digest('Castro2026!*', 'sha256'), 'hex'), 'SUPERADMIN', '["*"]'::jsonb, true),
  ('admin-002', 'Melanie', 'melanie', 'melanie@altus.mx', encode(digest('Melanie2026!*', 'sha256'), 'hex'), 'SUPERADMIN', '["*"]'::jsonb, true),
  ('admin-003', 'Hugo', 'hugo', 'hugo@altus.mx', encode(digest('Hugo2026!*', 'sha256'), 'hex'), 'SUPERADMIN', '["*"]'::jsonb, true),
  ('admin-004', 'Administrador General', 'admin', 'admin@checadordigital.mx', encode(digest('Admin2026!*', 'sha256'), 'hex'), 'SUPERADMIN', '["*"]'::jsonb, true)
ON CONFLICT (email) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  usuario = EXCLUDED.usuario,
  password_hash = EXCLUDED.password_hash,
  rol = EXCLUDED.rol,
  activo = EXCLUDED.activo;
