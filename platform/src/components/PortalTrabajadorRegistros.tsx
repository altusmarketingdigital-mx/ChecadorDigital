"use client"
import { useState, useCallback } from "react"
import {
  KeyRound,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Calendar,
  LogIn,
  Activity,
  Briefcase,
} from "lucide-react"

interface ColaboradorPerfil {
  nomina: string
  nombre: string
  puesto: string
  depto: string
}

interface RegistroAsistenciaItem {
  id: string
  nomina: string
  nombre: string
  tipoRegistro: string
  hora: string
  fecha: string
  timestamp: number
}

export function PortalTrabajadorRegistros() {
  const [nip, setNip] = useState("")
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [colaborador, setColaborador] = useState<ColaboradorPerfil | null>(null)
  const [registros, setRegistros] = useState<RegistroAsistenciaItem[]>([])
  const [actualizando, setActualizando] = useState(false)
  const [filtroTipo, setFiltroTipo] = useState<"TODOS" | "ENTRADA" | "SALIDA">("TODOS")

  const cargarRegistros = useCallback(async (nomina: string) => {
    setActualizando(true)
    try {
      const res = await fetch(
        `/api/colaborador/registros?nomina=${encodeURIComponent(nomina)}`,
        { cache: "no-store" }
      )
      const data = await res.json()
      if (data.success && Array.isArray(data.registros)) {
        setRegistros(data.registros)
      }
    } catch {
      // Ignorar error temporal
    } finally {
      setActualizando(false)
    }
  }, [])

  const iniciarSesionConNip = async (e: React.FormEvent) => {
    e.preventDefault()
    const nipClean = nip.trim()
    if (!nipClean) return

    setError(null)
    setCargando(true)

    try {
      const res = await fetch("/api/colaborador/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: nipClean }),
      })
      const data = await res.json()

      if (!res.ok || !data.success || !data.colaborador) {
        setError(data.error || "NIP incorrecto. Verifica el NIP asignado en tu registro.")
        setCargando(false)
        return
      }

      const perfil: ColaboradorPerfil = {
        nomina: data.colaborador.nomina,
        nombre: data.colaborador.nombre,
        puesto: data.colaborador.puesto,
        depto: data.colaborador.depto,
      }
      setColaborador(perfil)
      setNip("")
      await cargarRegistros(perfil.nomina)
    } catch {
      setError("No se pudo conectar con el servidor.")
    } finally {
      setCargando(false)
    }
  }

  const cerrarSesion = () => {
    setColaborador(null)
    setRegistros([])
    setError(null)
    setNip("")
    setFiltroTipo("TODOS")
  }

  if (!colaborador) {
    return (
      <div className="max-w-md mx-auto mt-8 bg-white rounded-3xl border border-slate-200/80 shadow-2xl p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#142238] to-[#1e3557] text-[#D95A3F] flex items-center justify-center shadow-lg mb-5">
          <KeyRound className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Consulta tus Registros
        </h1>
        <p className="text-xs text-slate-500 mt-1.5 mb-6 leading-relaxed">
          Ingresa con tu <strong>NIP registrado</strong> para consultar tu historial de entradas y salidas.
        </p>

        {error && (
          <div className="p-3.5 mb-5 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-center gap-2 text-xs font-semibold text-left">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={iniciarSesionConNip} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            required
            value={nip}
            onChange={(e) => setNip(e.target.value)}
            placeholder="••••"
            className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-lg font-mono font-bold text-center tracking-[0.4em] text-slate-900 outline-none focus:bg-white focus:border-[#D95A3F] focus:ring-4 focus:ring-[#D95A3F]/10 transition-all"
          />
          <button
            type="submit"
            disabled={cargando || !nip.trim()}
            className="w-full py-3.5 px-6 bg-[#D95A3F] hover:bg-[#C24C33] text-white font-extrabold rounded-2xl text-sm transition-all shadow-lg shadow-[#D95A3F]/25 disabled:opacity-50"
          >
            {cargando ? "Validando NIP..." : "Ver Mis Registros"}
          </button>
        </form>
      </div>
    )
  }

  const iniciales = colaborador.nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

  const ultimaEntrada = registros.find((r) => r.tipoRegistro === "ENTRADA")
  const ultimaSalida = registros.find((r) => r.tipoRegistro === "SALIDA")
  const registrosFiltrados =
    filtroTipo === "TODOS"
      ? registros
      : registros.filter((r) => r.tipoRegistro === filtroTipo)

  return (
    <div className="space-y-6">
      {/* Tarjeta de Perfil del Colaborador */}
      <div className="bg-gradient-to-r from-[#172844] via-[#1c3152] to-[#213a61] text-white rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#D95A3F] to-[#b8442c] flex items-center justify-center shrink-0 shadow-lg text-xl font-black tracking-wider text-white border border-white/20">
            {iniciales || "EM"}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-sky-400/15 border border-sky-400/30 text-[11px] font-mono font-bold text-sky-300">
                {colaborador.nomina}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Activo
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight mt-1">{colaborador.nombre}</h1>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
              <Briefcase className="w-3.5 h-3.5 text-[#D95A3F]" />
              <span>{colaborador.puesto} • {colaborador.depto}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => cargarRegistros(colaborador.nomina)}
            disabled={actualizando}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/15 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${actualizando ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
          <button
            onClick={cerrarSesion}
            className="px-4 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Tarjetas de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-lg flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total de Checadas
            </div>
            <div className="text-3xl font-black text-[#142238] mt-1">{registros.length}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Registros validados</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#142238] flex items-center justify-center shrink-0">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-lg flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Última Entrada
            </div>
            <div className="text-xl font-black text-emerald-600 mt-1 font-mono">
              {ultimaEntrada ? ultimaEntrada.hora : "—"}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
              {ultimaEntrada ? ultimaEntrada.fecha : "Sin entradas aún"}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
            <LogIn className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-lg flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Última Salida
            </div>
            <div className="text-xl font-black text-rose-600 mt-1 font-mono">
              {ultimaSalida ? ultimaSalida.hora : "—"}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
              {ultimaSalida ? ultimaSalida.fecha : "Sin salidas aún"}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
            <LogOut className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabla de Historial de Registros */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D95A3F]/10 text-[#D95A3F] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Historial de Checadas Registradas
              </h2>
              <p className="text-[11px] text-slate-500">
                Mostrando {registrosFiltrados.length} de {registros.length} movimientos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
            {(["TODOS", "ENTRADA", "SALIDA"] as const).map((op) => (
              <button
                key={op}
                onClick={() => setFiltroTipo(op)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  filtroTipo === op
                    ? "bg-[#142238] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {op === "TODOS" ? "Todos" : op === "ENTRADA" ? "Entradas" : "Salidas"}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-6">Fecha</th>
                <th className="py-3.5 px-6">Hora Oficial</th>
                <th className="py-3.5 px-6">Tipo de Registro</th>
                <th className="py-3.5 px-6">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registrosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400 text-xs">
                    No hay checadas para mostrar con este filtro.
                  </td>
                </tr>
              ) : (
                registrosFiltrados.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{reg.fecha}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono font-extrabold text-slate-900">
                      {reg.hora}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          reg.tipoRegistro === "ENTRADA"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            reg.tipoRegistro === "ENTRADA" ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {reg.tipoRegistro}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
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
    </div>
  )
}
