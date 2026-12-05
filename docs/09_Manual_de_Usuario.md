# Manual de Usuario — ALTUS Checador Digital

**Versión:** 1.0  
**Fecha:** 05 de diciembre de 2026  
**Sistema:** ALTUS — Control de Asistencia Laboral SaaS

---

## 1. Introducción
Bienvenido al **Manual de Usuario de ALTUS Checador Digital**. Este documento guía paso a paso a los **Administradores / Recursos Humanos** y a los **Colaboradores (Trabajadores)** en el uso diario de la plataforma para el registro de asistencia, gestión de personal, configuración de jornadas, revisión de incidencias y generación de reportes.

---

## 2. Acceso al Sistema (Inicio de Sesión)

1. Abre tu navegador e ingresa a la dirección de la plataforma (`/login`).
2. Introduce tu **Correo Corporativo** (o **Usuario**) y tu **Contraseña**.
3. Haz clic en **Ingresar al Panel**.

![Pantalla de Inicio de Sesión](./imagenes/01_login.png)

---

## 3. Panel Principal de Control (`/dashboard`)

Al iniciar sesión como administrador accederás al **Panel de Control General**, donde podrás visualizar:
- **Empleados Activos:** Total de colaboradores registrados en el directorio.
- **Presentes Hoy:** Colaboradores que han registrado su entrada en el día.
- **Retardos / Incidencias LFT:** Solicitudes pendientes de revisión.
- **Lectores Sincronizados:** Terminales biométricas activas.
- **Últimas Checadas Registradas:** Tabla en tiempo real con los eventos recibidos desde el Kiosco Web, Portal del Trabajador o lectores físicos.
- **Campana de Notificaciones (barra superior):** Muestra las checadas en tiempo real con fotografía facial y enlace satelital de ubicación GPS.

![Panel Principal de Control](./imagenes/02_panel_principal.png)

---

## 4. Directorio de Empleados (`/dashboard/empleados`)

Desde este módulo se da de alta al personal real de la empresa para que pueda registrar su asistencia:

1. En el menú lateral izquierdo, selecciona **Empleados**.
2. Haz clic en el botón **+ Nuevo Empleado**.
3. Captura el **Número de Nómina** (ej. `EMP-001`), **Nombre Completo**, **Puesto**, **Departamento**, **Jornada LFT** y asigna una **Contraseña o PIN de acceso** (4 dígitos o alfanumérica).
4. Haz clic en **Guardar**. El colaborador quedará habilitado de inmediato para checar desde el Portal del Trabajador o el Kiosco.

![Directorio de Empleados](./imagenes/03_directorio_empleados.png)

---

## 5. Kiosco de Asistencia en Sitio (`/dashboard/asistencia`)

El **Kiosco de Asistencia** está pensado para tabletas o computadoras ubicadas en recepción o entrada de planta:

1. Selecciona al colaborador de la lista (o utiliza **+ Ingresar otra nómina manual**).
2. Verifica que la cámara facial y el GPS estén activos.
3. Presiona el botón correspondiente al evento: **ENTRADA**, **SALIDA**, **INICIO PAUSA** o **FIN PAUSA**.
4. El sistema capturará la fotografía de verificación y enviará la notificación en tiempo real al administrador.

![Kiosco de Asistencia](./imagenes/04_kiosco_asistencia.png)

---

## 6. Portal del Trabajador (`/checador`)

Cada colaborador puede registrar su asistencia desde su propio teléfono celular (Android / iOS) o computadora sin necesidad de entrar al panel administrativo:

1. Ingresa a la ruta `/checador` (o desde el acceso **Portal Trabajador**).
2. Escribe tu **Número de Nómina o Usuario** (ej. `EMP-001`) y tu **Contraseña o PIN de Seguridad** asignado por Recursos Humanos.
3. Valida tu identidad (fotografía facial / huella biométrica y ubicación GPS).
4. Selecciona **Registrar Entrada**, **Inicio de Comida**, **Fin de Comida** o **Registrar Salida**.

![Portal del Trabajador](./imagenes/09_portal_trabajador.png)

---

## 7. Jornadas y Horarios (`/dashboard/jornadas`)

En esta sección se administran las reglas de horario conforme a la Ley Federal del Trabajo:
- **Diurna** (ej. `08:00 - 17:00`, tolerancia 10 min)
- **Nocturna** (ej. `20:00 - 04:00`, tolerancia 15 min)
- **Mixta** (ej. `14:00 - 21:30`, tolerancia 10 min)

Puedes crear nuevas reglas con **+ Nueva Jornada** o consultar el personal asignado a cada turno.

![Jornadas y Horarios](./imagenes/05_jornadas_horarios.png)

---

## 8. Lectores de Huella y Carga de Checador (`/dashboard/dispositivos`)

Permite monitorear los relojes checadores físicos (ZKTeco / protocolo Push ADMS) e importar archivos de asistencia desde memoria USB (`.txt`, `.dat`, `.csv`):
- Haz clic en **+ Vincular Checador** para dar de alta una terminal biométrica con su número de serie.
- Utiliza **Carga de Checador** en el menú lateral para subir archivos exportados manualmente y detectar duplicados automáticamente.

![Lectores de Huella](./imagenes/06_lectores_huella.png)

---

## 9. Incidencias LFT (`/dashboard/incidencias`)

Muestra las solicitudes de aclaración de asistencia (omisión de entrada/salida, permisos médicos, etc.):
- Haz clic en **Aprobar** para generar una enmienda complementaria sin alterar el registro biométrico original (cumplimiento de inmutabilidad STPS).
- Haz clic en **Rechazar** si la solicitud no procede.

![Incidencias LFT](./imagenes/07_incidencias_lft.png)

---

## 10. Centro de Reportes Laborales (`/dashboard/reportes`)

Desde este módulo puedes exportar en un clic:
- **Expediente de Inspección Laboral (STPS):** Archivo `.txt` con resumen de cumplimiento, conteo de empleados activos y firma criptográfica SHA-256.
- **Reporte Mensual de Prenómina:** Archivo `.csv` compatible con Excel con el listado de empleados y resumen de asistencia.

![Centro de Reportes Laborales](./imagenes/08_centro_reportes.png)

---

## 11. Cerrar Sesión
Para salir de forma segura de tu cuenta administrativa, haz clic en **Cerrar Sesión** en la parte inferior del menú lateral izquierdo.
