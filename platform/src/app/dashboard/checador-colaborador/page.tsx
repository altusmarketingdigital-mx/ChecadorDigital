import Link from "next/link"
import { Metadata } from "next"
import { PortalTrabajadorRegistros } from "@/components/PortalTrabajadorRegistros"
import { ExternalLink } from "lucide-react"

export const metadata: Metadata = {
  title: "Portal del Trabajador | ALTUS",
  description: "Consulta de registros de asistencia del trabajador mediante su NIP registrado.",
}

export default function ChecadorColaboradorDashboardPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Encabezado y Botón Kiosco Pantalla Completa */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#D95A3F]/10 text-[#D95A3F] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
              Portal del Trabajador
            </span>
            <span className="text-xs text-slate-400">• Consulta de Asistencia</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#142238] mt-1">
            Mis Registros de Asistencia
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            El empleado inicia sesión con su NIP registrado para consultar su historial de entradas y salidas.
          </p>
        </div>

        <Link
          href="/checador"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-5 py-3 bg-[#D95A3F] hover:bg-[#b8442c] text-white font-extrabold rounded-2xl text-xs sm:text-sm shadow-lg shadow-[#D95A3F]/25 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0"
        >
          <span>Abrir Checador en Pantalla Completa</span>
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      {/* Consulta de Registros del Trabajador con NIP */}
      <PortalTrabajadorRegistros />
    </div>
  )
}
