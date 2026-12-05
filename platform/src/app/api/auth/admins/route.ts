import { NextResponse } from 'next/server'
import { obtenerAdministradores } from '@/lib/admins'

export async function GET() {
  const administradores = obtenerAdministradores()
  return NextResponse.json({
    success: true,
    total: administradores.length,
    administradores,
  })
}
