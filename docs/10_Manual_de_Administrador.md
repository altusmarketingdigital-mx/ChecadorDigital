# Manual de Administrador del Sistema — ALTUS Checador Digital

**Versión:** 1.0  
**Fecha:** 05 de diciembre de 2026  
**Plataforma:** ALTUS — Control de Asistencia Laboral SaaS (Next.js / TypeScript / Prisma / PostgreSQL)

---

## 1. Propósito del Manual
Este documento está dirigido a los **Administradores Completos (`SUPERADMIN`)** encargados de operar, configurar, auditar y mantener la plataforma **ALTUS Checador Digital**. Describe las cuentas administrativas aprovisionadas, la gestión de personal real, la configuración normativa y de jornadas, la integración con lectores biométricos y la generación de expedientes de cumplimiento ante la STPS.

---

## 2. Cuentas de Administrador Completo (`SUPERADMIN`)

El sistema cuenta con **3 cuentas de Administrador Completo** con acceso total (`permisos: ["*"]`) a todos los módulos administrativos, reportes, configuración normativa y gestión de personal:

| Nombre | Usuario | Correo Corporativo | Contraseña Inicial | Rol | Nivel de Acceso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Ing. Castro** | `ing.castro` | `ing.castro@altus.mx` | `Castro2026!*` | `SUPERADMIN` | Completo (`*`) |
| **Melanie** | `melanie` | `melanie@altus.mx` | `Melanie2026!*` | `SUPERADMIN` | Completo (`*`) |
| **Hugo** | `hugo` | `hugo@altus.mx` | `Hugo2026!*` | `SUPERADMIN` | Completo (`*`) |

> **Recomendación de Seguridad:** Una vez iniciado el primer acceso en producción, se recomienda actualizar las contraseñas iniciales y habilitar el almacenamiento persistente en PostgreSQL mediante Prisma (`DATABASE_URL` en `platform/.env`).

### 2.1. Inicio de Sesión Administrativo
1. Ingresar a la ruta `/login`.
2. Introducir el **Correo Corporativo** o **Nombre de Usuario** (por ejemplo `ing.castro@altus.mx` o `ing.castro`) y la contraseña correspondiente.
3. El endpoint `POST /api/auth/login` valida las credenciales contra el registro de administradores (`platform/src/lib/admins.ts`) y emite la cookie segura `httpOnly` llamada `app_session` con vigencia de 30 días.

### 2.2. Alta de Nuevos Administradores
- Desde la ruta `/setup-admin` (o vía `POST /api/auth/register-admin`) es posible aprovisionar cuentas adicionales con rol `SUPERADMIN`.
- El listado de administradores activos (sin exponer hashes de contraseña) puede consultarse en `GET /api/auth/admins`.

---

## 3. Estado Restablecido del Sistema (Listo para Producción)

El sistema ha sido restablecido a **estado limpio** para comenzar el registro de información real de la empresa:
- **Directorio de Empleados (`/dashboard/empleados`):** 0 empleados de prueba.
- **Registros de Asistencia y Notificaciones:** 0 checadas ficticias.
- **Incidencias LFT (`/dashboard/incidencias`):** 0 solicitudes de prueba.
- **Acuerdos Legales (`/dashboard/acuerdos`):** 0 constancias de ejemplo.
- **Dispositivos Biométricos (`/dashboard/dispositivos`):** 0 terminales simuladas.
- **Autenticación de Colaboradores (`/checador`):** Solo permite acceso a colaboradores previamente dados de alta en el Directorio de Empleados.

---

## 4. Gestión Operativa por Módulos

### 4.1. Panel Principal (`/dashboard`)
Muestra en tiempo real:
- Total de **Empleados Activos** (sincronizado con `/api/empleados`).
- **Presentes Hoy** y porcentaje de asistencia calculado sobre eventos de `ENTRADA`.
- **Retardos / Incidencias LFT** y **Lectores Sincronizados**.
- Tabla de **Últimas Checadas Registradas** en vivo.
- Centro de notificaciones en la barra superior (`NotificationCenter`) con fotografía facial capturada y enlace a Google Maps de la ubicación GPS.

### 4.2. Alta y Administración de Empleados (`/dashboard/empleados`)
1. Haz clic en **Nuevo Empleado**.
2. Completa los campos obligatorios:
   - **Número de Nómina** (ej. `EMP-001` — el sistema sugiere el siguiente consecutivo).
   - **Nombre Completo**.
   - **Puesto** y **Departamento**.
   - **Jornada LFT** (`Diurna 8:00 - 17:00`, `Nocturna 20:00 - 04:00`, `Mixta 14:00 - 21:30`).
   - **Contraseña o PIN de Acceso** (puede generarse un PIN aleatorio de 4 dígitos).
3. Al guardar, el empleado se registra mediante `POST /api/empleados` y queda habilitado de inmediato para registrar asistencia en `/checador` (Portal del Trabajador) y en el Kiosco (`/dashboard/asistencia`).

### 4.3. Jornadas y Horarios (`/dashboard/jornadas`)
- Permite definir y editar reglas de jornada conforme a la Ley Federal del Trabajo (Diurna, Nocturna, Mixta) y su tolerancia en minutos.
- Desde cada tarjeta de jornada se puede consultar el personal asignado.

### 4.4. Lectores de Huella Biométricos (`/dashboard/dispositivos`) y Carga de Checador (`/dashboard/importar-checador`)
- **Protocolo Push (ADMS):** Configurar el lector físico (ej. ZKTeco) apuntando al endpoint:
  `https://<tu-dominio>/api/hardware/push?SN=<NUMERO_SERIE>`
- **Carga Manual / USB:** En `/dashboard/importar-checador` se pueden importar archivos `.txt`, `.dat` o `.csv` exportados desde checadores USB; el endpoint `POST /api/asistencia/importar-archivo` detecta duplicados automáticamente y asocia los números de nómina con el catálogo real de empleados.

### 4.5. Incidencias LFT (`/dashboard/incidencias`)
- Permite aprobar o rechazar solicitudes de omisión de chequeo o permisos médicos.
- **Principio de Inmutabilidad STPS:** Aprobar una incidencia genera una enmienda complementaria sin sobrescribir ni alterar el registro biométrico original.

### 4.6. Marco Normativo (`/dashboard/normativa`) y Acuerdos Legales (`/dashboard/acuerdos`)
- **Marco Normativo:** Consulta y gestión de reglas vigentes LFT / Reforma 2026 (límites de jornada y tolerancias).
- **Acuerdos Legales:** Emisión de constancias de consentimiento biométrico con firma electrónica simple y hash criptográfico **SHA-256**, descargables en formato `.txt`.

### 4.7. Centro de Reportes (`/dashboard/reportes`)
- **Expediente de Inspección Laboral (STPS):** Genera `Expediente_STPS_Inspeccion.txt` con el conteo real de empleados registrados, tolerancias aplicadas y firma de verificación SHA-256.
- **Reporte Mensual de Prenómina:** Exporta `Reporte_Mensual_Prenomina.csv` con la lista real de empleados activos para integración contable/nómina.

---

## 5. Arquitectura de Rutas y Seguridad

- El middleware (`platform/src/middleware.ts`) protege todas las rutas de `/dashboard/*` exigiendo la cookie `app_session`.
- Las rutas públicas permitidas sin sesión administrativa son: `/login`, `/checador`, `/setup-admin`, `/api/auth/*`, `/api/colaborador/*`, `/api/asistencia/*`, `/api/push/*` y `/api/hardware/*`.
- Para cerrar sesión, utilizar el botón **Cerrar Sesión** en la barra lateral (elimina la cookie `app_session` y redirige a `/login`).
