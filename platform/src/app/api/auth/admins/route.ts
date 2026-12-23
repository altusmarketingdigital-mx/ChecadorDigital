import { NextResponse } from 'next/server'
import { obtenerAdministradores } from '@/lib/admins'

export async function GET() {
  const administradores = await obtenerAdministradores()
  return NextResponse.json({
    success: true,
    total: administradores.length,
    administradores,
  })
}
