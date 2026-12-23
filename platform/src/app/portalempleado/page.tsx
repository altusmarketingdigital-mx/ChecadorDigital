import { Metadata } from "next"
import { AltusLogo } from "@/components/AltusLogo"
import { PortalTrabajadorRegistros } from "@/components/PortalTrabajadorRegistros"
import { ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Portal del Empleado | ALTUS Checador",
  description: "Consulta de registros de asistencia del trabajador mediante su NIP registrado.",
}

export default function PortalEmpleadoPage() {
  return (
    <main className="min-h-screen bg-[#0c1626] text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Luces ambientales sutiles de fondo */}
      <div className="pointer-events-none fixed -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-[#D95A3F]/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-sky-500/10 blur-3xl" />

      <div className="max-w-5xl w-full mx-auto flex-1 flex flex-col relative z-10">
        {/* Barra Superior */}
        <header className="w-full flex items-center justify-between gap-3 pb-5 border-b border-white/10 mb-8">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#142238] border border-white/20 p-1.5 flex items-center justify-center shadow-lg">
              <AltusLogo className="w-full h-full" />
            </div>
            <div>
              <span className="text-xl font-black tracking-wider text-white">ALTUS</span>
              <span className="block text-[10px] text-[#D95A3F] font-extrabold tracking-widest uppercase">
                Portal del Empleado
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Consulta de Asistencia</span>
          </div>
        </header>

        {/* Contenido Principal */}
        <div className="w-full flex-1">
          <PortalTrabajadorRegistros />
        </div>
      </div>

      {/* Pie de Página */}
      <footer className="max-w-5xl w-full mx-auto pt-6 border-t border-white/10 mt-10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2 relative z-10">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Cumplimiento Oficial STPS y Ley Federal del Trabajo • Registros con Validez Jurídica</span>
        </div>
        <div className="text-slate-500 font-mono">
          ALTUS Digital • Portal del Empleado
        </div>
      </footer>
    </main>
  )
}
