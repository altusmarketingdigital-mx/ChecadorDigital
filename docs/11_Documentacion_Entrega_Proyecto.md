# Documentación de Entrega del Proyecto — ALTUS Checador Digital

**Proyecto:** ALTUS — Sistema de Control de Asistencia Laboral SaaS  
**Fecha de Entrega:** 05 de diciembre de 2026  
**Versión:** 1.0 (Lista para Registro de Personal Real)

---

## 1. Resumen Ejecutivo

Se entrega la plataforma **ALTUS Checador Digital**, un sistema web y móvil (PWA) para el control de asistencia laboral en México, diseñado bajo los lineamientos de la **Ley Federal del Trabajo (LFT)** y disposiciones de la **STPS**.

Como parte del proceso de entrega y puesta en marcha, se completaron las siguientes actividades:
1. **Restablecimiento integral del sistema:** Se eliminaron todos los datos ficticios y de demostración (empleados, checadas, notificaciones, incidencias, acuerdos y dispositivos simulados), dejando la plataforma limpia para el alta inmediata de colaboradores reales.
2. **Aprovisionamiento de 3 Cuentas de Administrador Completo (`SUPERADMIN`):** Se crearon y habilitaron las cuentas maestras para **Ing. Castro**, **Melanie** y **Hugo**, con acceso total a todos los módulos.
3. **Documentación completa:** Se entregan el **Manual de Usuario con capturas de pantalla** (`docs/09_Manual_de_Usuario.md`), el **Manual de Administrador** (`docs/10_Manual_de_Administrador.md`) y esta **Documentación de Entrega del Proyecto**.

---

## 2. Inventario de Entregables

### 2.1. Código Fuente (`platform/`)
- **Framework:** Next.js `16.4.0` (App Router), React `19.3.0`, TypeScript `5`, Tailwind CSS `4`.
- **Módulos Web Implementados:**
  - `/login` — Autenticación de Administradores (`POST /api/auth/login`).
  - `/setup-admin` — Aprovisionamiento de cuentas `SUPERADMIN` (`POST /api/auth/register-admin`).
  - `/dashboard` — Panel Principal con métricas en tiempo real y centro de notificaciones.
  - `/dashboard/empleados` — Directorio de Empleados y asignación de PIN/contraseña (`GET/POST /api/empleados`).
  - `/dashboard/checador-colaborador` y `/checador` — Portal del Trabajador con verificación facial, huella biométrica y geolocalización GPS (`POST /api/colaborador/auth`, `POST /api/asistencia`).
  - `/dashboard/asistencia` — Kiosco de Asistencia en sitio con cámara y GPS.
  - `/dashboard/jornadas` — Configuración de Jornadas y Horarios LFT.
  - `/dashboard/dispositivos` — Gestión de Lectores de Huella (Push ADMS `/api/hardware/push`).
  - `/dashboard/importar-checador` — Carga masiva de checadores USB/CSV/TXT (`/api/asistencia/importar-archivo`).
  - `/dashboard/incidencias` — Gestión de Incidencias LFT con trazabilidad inmutable.
  - `/dashboard/normativa` — Marco Normativo LFT / STPS.
  - `/dashboard/acuerdos` — Emisión y descarga de Acuerdos Legales con hash SHA-256.
  - `/dashboard/reportes` — Centro de Reportes Laborales (Expediente STPS y CSV de Prenómina).
- **Esquema de Base de Datos:** `platform/prisma/schema.prisma` (PostgreSQL Multi-Tenant) y `docs/supabase_schema.sql`.
- **Soporte PWA / Móvil:** `platform/public/manifest.json`, `platform/public/sw.js` y soporte Web Push (`web-push`).

### 2.2. Documentación (`docs/`)
- `01_Arquitectura.md` — Arquitectura SaaS y pila tecnológica.
- `02_Modelo_Datos.md` — Modelo entidad-relación y tablas principales.
- `03_Checklist_Desarrollo.md` — Checklist técnico de desarrollo.
- `04_Plan_de_Trabajo.md` — Plan de trabajo del proyecto.
- `05_Plan_de_Pruebas_y_Resultados.md` — Plan de pruebas.
- `06_Guia_Despliegue_e_Instalacion.md` — Guía de despliegue en la nube y configuración `.env`.
- `07_Guia_App_Hibrida_iOS.md` — Guía de instalación PWA / iOS.
- `08_Notificaciones_Asistencia_Tiempo_Real.md` — Flujo de notificaciones en tiempo real y Web Push.
- `09_Manual_de_Usuario.md` — Manual de Usuario paso a paso con capturas de pantalla.
- `10_Manual_de_Administrador.md` — Manual de Administrador del Sistema.
- `11_Documentacion_Entrega_Proyecto.md` — Documento de Entrega del Proyecto (este documento).

---

## 3. Matriz de Accesos Entregados

| Responsable | Usuario | Correo de Acceso | Contraseña Inicial | Rol |
| :--- | :--- | :--- | :--- | :--- |
| **Ing. Castro** | `ing.castro` | `ing.castro@altus.mx` | `Castro2026!*` | `SUPERADMIN` |
| **Melanie** | `melanie` | `melanie@altus.mx` | `Melanie2026!*` | `SUPERADMIN` |
| **Hugo** | `hugo` | `hugo@altus.mx` | `Hugo2026!*` | `SUPERADMIN` |

---

## 4. Puesta en Marcha y Operación

### 4.1. Ejecución en Entorno Local
```bash
cd platform
npm install
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### 4.2. Recomendaciones para Producción
1. Configurar `platform/.env` con `DATABASE_URL` apuntando a una instancia PostgreSQL (ej. Supabase o RDS) y ejecutar `npx prisma migrate dev` + `npx prisma generate` para persistencia en base de datos.
2. Cambiar las contraseñas iniciales de las 3 cuentas `SUPERADMIN` tras el primer inicio de sesión.
3. Configurar HTTPS (TLS 1.3) para habilitar cámara facial, geolocalización GPS y notificaciones Web Push en dispositivos móviles y lectores ZKTeco ADMS.

---

## 5. Acta de Conformidad de Entrega

| Concepto | Estado |
| :--- | :--- |
| Restablecimiento de datos de prueba | Completado |
| Creación de 3 cuentas Administrador Completo (Ing. Castro, Melanie, Hugo) | Completado |
| Manual de Usuario con capturas de pantalla | Completado |
| Manual de Administrador | Completado |
| Documentación de Entrega del Proyecto | Completado |
