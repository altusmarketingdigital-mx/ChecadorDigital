"use client"
import { useState, useCallback } from "react"
import {
  KeyRound,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  User,
  Calendar,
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
  }

  if (!colaborador) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#142238] text-[#D95A3F] flex items-center justify-center shadow-md mb-4">
          <KeyRound className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900">
          Consulta tus Registros de Asistencia
        </h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          Ingresa con tu NIP registrado para ver tu historial de entradas y salidas.
        </p>

        {error && (
          <div className="p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold text-left">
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
            placeholder="Ingresa tu NIP"
            className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-mono font-bold text-center tracking-widest text-slate-900 outline-none focus:bg-white focus:border-[#D95A3F]"
          />
          <button
            type="submit"
            disabled={cargando || !nip.trim()}
            className="w-full py-3.5 px-6 bg-[#D95A3F] hover:bg-[#C24C33] text-white font-extrabold rounded-2xl text-sm transition-all shadow-md disabled:opacity-50"
          >
            {cargando ? "Validando NIP..." : "Ver Mis Registros"}
          </button>
        </form>
      </div>
    )
  }

  const ultimaEntrada = registros.find((r) => r.tipoRegistro === "ENTRADA")
  const ultimaSalida = registros.find((r) => r.tipoRegistro === "SALIDA")

  return (
    <div className="space-y-6">
      {/* Tarjeta de Perfil del Colaborador */}
      <div className="bg-[#142238] text-white rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#D95A3F] flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-[11px] font-mono font-bold text-[#38bdf8]">
              {colaborador.nomina}
            </span>
            <h2 className="text-xl font-black">{colaborador.nombre}</h2>
            <p className="text-xs text-slate-300">
              {colaborador.puesto} • {colaborador.depto}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => cargarRegistros(colaborador.nomina)}
            disabled={actualizando}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${actualizando ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
          <button
            onClick={cerrarSesion}
            className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Resumen Rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase">Total de Checadas</div>
          <div className="text-2xl font-black text-[#142238] mt-1">{registros.length}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase">Última Entrada</div>
          <div className="text-lg font-black text-emerald-600 mt-1 font-mono">
            {ultimaEntrada ? `${ultimaEntrada.fecha} • ${ultimaEntrada.hora}` : "Sin registros"}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase">Última Salida</div>
          <div className="text-lg font-black text-rose-600 mt-1 font-mono">
            {ultimaSalida ? `${ultimaSalida.fecha} • ${ultimaSalida.hora}` : "Sin registros"}
          </div>
        </div>
      </div>

      {/* Tabla de Historial de Registros */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D95A3F]" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Historial de Checadas Registradas
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {registros.length} movimientos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Fecha</th>
                <th className="p-4">Hora Oficial</th>
                <th className="p-4">Tipo de Registro</th>
                <th className="p-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registros.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-slate-400 text-xs">
                    Aún no tienes checadas registradas en el sistema.
                  </td>
                </tr>
              ) : (
                registros.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-semibold text-slate-700 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{reg.fecha}</span>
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
    </div>
  )
}
