import { NextResponse } from 'next/server'
import { registrarAdministrador } from '@/lib/admins'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nombreCompleto, email, password, empresa } = body

    if (!email || !password || !empresa) {
      return NextResponse.json({ success: false, error: "Faltan campos obligatorios" }, { status: 400 })
    }

    const admin = await registrarAdministrador({
      nombre: nombreCompleto || email,
      email,
      password,
    })

    console.log(`[Admin Provisioning] Nueva cuenta creada: ${admin.email} (${admin.rol}) para empresa ${empresa}`);

    return NextResponse.json({
      success: true,
      mensaje: "Cuenta de administrador aprovisionada correctamente",
      usuario: {
        id: admin.id,
        nombre: admin.nombre,
        email: admin.email,
        rol: admin.rol,
        empresa
      }
    })

  } catch (error) {
    console.error("Error aprovisionando cuenta admin:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
