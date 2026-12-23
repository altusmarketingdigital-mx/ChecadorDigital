import { NextResponse } from 'next/server'
import { autenticarAdministrador } from '@/lib/admins'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Por favor ingresa correo/usuario y contraseña" }, { status: 400 })
    }

    const admin = await autenticarAdministrador(email, password)
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Credenciales de administrador inválidas" },
        { status: 401 }
      )
    }

    const response = NextResponse.json({
      success: true,
      mensaje: "Inicio de sesión exitoso",
      usuario: {
        id: admin.id,
        nombre: admin.nombre,
        email: admin.email,
        rol: admin.rol,
        permisos: admin.permisos,
      }
    })

    // Inyectar la cookie 'app_session' que desbloquea el middleware hacia /dashboard
    response.cookies.set({
      name: 'app_session',
      value: Buffer.from(JSON.stringify({
        id: admin.id,
        nombre: admin.nombre,
        email: admin.email,
        rol: admin.rol,
        loggedAt: Date.now()
      })).toString('base64'),
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30 // 30 días de sesión activa
    })

    return response

  } catch (error) {
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
