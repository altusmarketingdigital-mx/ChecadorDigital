"use client"
import { useState, useEffect, useCallback } from "react"
import {
  ClipboardList,
  Search,
  RefreshCw,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Calendar,
  FileDown,
  Users,
  Filter,
} from "lucide-react"

interface UbicacionItem {
  lat: number
  lng: number
  precision?: number
  mapaUrl: string
  direccionAprox?: string
}

interface RegistroBitacora {
  id: string
  nomina: string
  nombre: string
  tipoRegistro: string
  hora: string
  fecha: string
  timestamp: number
  foto?: string
  ubicacion?: UbicacionItem
}

interface EmpleadoOpcion {
  nomina: string
  nombre: string
}

export default function BitacoraRegistroPage() {
  const [registros, setRegistros] = useState<RegistroBitacora[]>([])
  const [empleados, setEmpleados] = useState<EmpleadoOpcion[]>([])
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState<string>("TODOS")
  const [tipoFiltro, setTipoFiltro] = useState<string>("TODOS")
  const [busqueda, setBusqueda] = useState<string>("")
  const [fechaDesde, setFechaDesde] = useState<string>("")
  const [fechaHasta, setFechaHasta] = useState<string>("")
  const [cargando, setCargando] = useState<boolean>(true)
  const [fotoModal, setFotoModal] = useState<RegistroBitacora | null>(null)

  const cargarDatos = useCallback(async () => {
    setCargando(true)
    try {
      const [resReg, resEmp] = await Promise.all([
        fetch("/api/notificaciones", { cache: "no-store" }),
        fetch("/api/empleados", { cache: "no-store" }),
      ])
      const dataReg = await resReg.json()
      const dataEmp = await resEmp.json()

      const listaRegistros: RegistroBitacora[] =
        dataReg.success && Array.isArray(dataReg.notificaciones)
          ? dataReg.notificaciones
          : []
      setRegistros(listaRegistros)

      const mapaEmps = new Map<string, string>()
      if (dataEmp.success && Array.isArray(dataEmp.empleados)) {
        for (const e of dataEmp.empleados) {
          mapaEmps.set(String(e.nomina).toUpperCase(), e.nombre)
        }
      }
      for (const r of listaRegistros) {
        const key = String(r.nomina).toUpperCase()
        if (!mapaEmps.has(key)) {
          mapaEmps.set(key, r.nombre)
        }
      }
      setEmpleados(
        Array.from(mapaEmps.entries()).map(([nomina, nombre]) => ({ nomina, nombre }))
      )
    } catch {
      // Ignorar errores temporales
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  // Normalizar fecha DD/MM/YYYY (o timestamp) a YYYY-MM-DD para comparar con <input type="date">
  const obtenerFechaIso = (reg: RegistroBitacora): string => {
    const match = String(reg.fecha || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (match) {
      const [, dd, mm, yyyy] = match
      return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`
    }
    if (reg.timestamp) {
      const d = new Date(reg.timestamp)
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      return `${yyyy}-${mm}-${dd}`
    }
    return ""
  }

  const registrosFiltrados = registros.filter((reg) => {
    const coincideEmpleado =
      empleadoSeleccionado === "TODOS" ||
      reg.nomina.toUpperCase() === empleadoSeleccionado.toUpperCase()

    const coincideTipo =
      tipoFiltro === "TODOS" || reg.tipoRegistro.toUpperCase() === tipoFiltro

    const fechaIso = obtenerFechaIso(reg)
    const coincideDesde = !fechaDesde || (fechaIso && fechaIso >= fechaDesde)
    const coincideHasta = !fechaHasta || (fechaIso && fechaIso <= fechaHasta)

    const q = busqueda.trim().toLowerCase()
    const coincideTexto =
      !q ||
      reg.nombre.toLowerCase().includes(q) ||
      reg.nomina.toLowerCase().includes(q) ||
      reg.fecha.toLowerCase().includes(q)

    return coincideEmpleado && coincideTipo && coincideDesde && coincideHasta && coincideTexto
  })

  const exportarCsv = () => {
    const encabezado = "Nomina,Nombre,Fecha,Hora,Tipo_Evento,Ubicacion_GPS\n"
    const filas = registrosFiltrados
      .map(
        (r) =>
          `"${r.nomina}","${r.nombre}","${r.fecha}","${r.hora}","${r.tipoRegistro}","${r.ubicacion?.mapaUrl || ""}"`
      )
      .join("\n")
    const blob = new Blob([encabezado + filas], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `Bitacora_Registros_${empleadoSeleccionado}.csv`
    a.click()
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142238] flex items-center gap-2.5">
            <ClipboardList className="w-7 h-7 text-[#D95A3F]" />
            <span>Bitácora de Registro</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Historial completo de entradas y salidas registradas con fotografía facial y geolocalización GPS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={cargarDatos}
            disabled={cargando}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 text-xs sm:text-sm font-semibold shadow-xs transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
          <button
            onClick={exportarCsv}
            disabled={registrosFiltrados.length === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#142238] hover:bg-[#1e3252] text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
          >
            <FileDown className="w-4 h-4 text-[#D95A3F]" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Selector de Empleado */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <Users className="w-4 h-4 text-[#D95A3F] shrink-0" />
            <select
              value={empleadoSeleccionado}
              onChange={(e) => setEmpleadoSeleccionado(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-800 outline-none cursor-pointer"
            >
              <option value="TODOS">Todos los empleados ({registros.length})</option>
              {empleados.map((emp) => (
                <option key={emp.nomina} value={emp.nomina}>
                  {emp.nombre} ({emp.nomina})
                </option>
              ))}
            </select>
          </div>

          {/* Filtro de Tipo */}
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={tipoFiltro}
              onChange={(e) => setTipoFiltro(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-800 outline-none cursor-pointer"
            >
              <option value="TODOS">Todos los eventos</option>
              <option value="ENTRADA">Solo Entradas</option>
              <option value="SALIDA">Solo Salidas</option>
            </select>
          </div>

          {/* Buscador */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, nómina o fecha..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium outline-none focus:bg-white focus:border-[#D95A3F]"
            />
          </div>
        </div>

        {/* Filtro por Fecha (Desde / Hasta) */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <Calendar className="w-4 h-4 text-[#D95A3F]" />
            <span>Filtrar por fecha:</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500 font-semibold">Desde</label>
            <input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-[#D95A3F]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500 font-semibold">Hasta</label>
            <input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:bg-white focus:border-[#D95A3F]"
            />
          </div>
          {(fechaDesde || fechaHasta) && (
            <button
              type="button"
              onClick={() => {
                setFechaDesde("")
                setFechaHasta("")
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Limpiar fechas
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Bitácora */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Mostrando {registrosFiltrados.length} de {registros.length} registros
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Empleado</th>
                <th className="p-4">Fecha</th>
                <th className="p-4">Hora Oficial</th>
                <th className="p-4">Tipo de Evento</th>
                <th className="p-4">Evidencia (Foto / GPS)</th>
                <th className="p-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400 text-xs">
                    Cargando bitácora de registros...
                  </td>
                </tr>
              ) : registrosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400 text-xs">
                    No se encontraron registros para el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                registrosFiltrados.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{reg.nombre}</div>
                      <div className="text-[11px] font-mono font-semibold text-[#D95A3F]">
                        {reg.nomina}
                      </div>
                    </td>
                    <td className="p-4 text-slate-700 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{reg.fecha}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-900">{reg.hora}</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          reg.tipoRegistro === "ENTRADA"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {reg.tipoRegistro}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        {reg.foto && (
                          <button
                            type="button"
                            onClick={() => setFotoModal(reg)}
                            className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-[#D95A3F] transition-all shrink-0"
                            title="Ver fotografía capturada"
                          >
                            <img
                              src={reg.foto}
                              alt={reg.nombre}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        )}
                        {reg.ubicacion?.mapaUrl ? (
                          <a
                            href={reg.ubicacion.mapaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 text-[11px] font-bold"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>Ver Mapa</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">Sin GPS</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Validado
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para ampliar fotografía */}
      {fotoModal && (
        <div
          onClick={() => setFotoModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">{fotoModal.nombre}</h3>
                <p className="text-xs text-slate-500 font-mono">
                  {fotoModal.nomina} • {fotoModal.fecha} {fotoModal.hora}
                </p>
              </div>
              <button
                onClick={() => setFotoModal(null)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                Cerrar
              </button>
            </div>
            {fotoModal.foto && (
              <img
                src={fotoModal.foto}
                alt={fotoModal.nombre}
                className="w-full rounded-2xl border border-slate-200 object-cover"
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
