import { NextResponse } from 'next/server'
import { autenticarColaborador, buscarColaboradorPorHuella, buscarColaboradorPorPin, obtenerColaboradores } from '@/lib/colaboradores'
import { generarAvatarBiometrico } from '@/lib/avatarHelper'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { usuario, password, huellaId, pin } = body

    let colaborador = null
    if (huellaId) {
      colaborador = await buscarColaboradorPorHuella(huellaId)
      if (!colaborador) {
        return NextResponse.json(
          {
            success: false,
            error: "Huella no reconocida. Registra primero la huella del empleado en el Directorio.",
          },
          { status: 404 }
        )
      }
    } else if (pin && !usuario) {
      const resPin = await buscarColaboradorPorPin(pin)
      if (resPin.duplicado) {
        return NextResponse.json(
          {
            success: false,
            error: "Hay más de un empleado con ese mismo NIP. Asigna un NIP único a cada empleado en el Directorio.",
          },
          { status: 409 }
        )
      }
      colaborador = resPin.colaborador
    } else {
      if (!usuario || !password) {
        return NextResponse.json(
          { success: false, error: "Ingresa tu número de nómina/usuario y contraseña" },
          { status: 400 }
        )
      }
      colaborador = await autenticarColaborador(usuario, password)
    }

    if (!colaborador) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Credenciales incorrectas. Verifica tu nómina/usuario y contraseña (PIN por defecto: 1234)." 
        },
        { status: 401 }
      )
    }

    const fotoBiometrica = generarAvatarBiometrico(colaborador.nombre, colaborador.nomina, colaborador.genero)

    return NextResponse.json({
      success: true,
      mensaje: `¡Bienvenido, ${colaborador.nombre}!`,
      colaborador: {
        nomina: colaborador.nomina,
        nombre: colaborador.nombre,
        puesto: colaborador.puesto,
        depto: colaborador.depto,
        foto: fotoBiometrica,
        huellaRegistrada: colaborador.huellaRegistrada,
        rostroRegistrado: colaborador.rostroRegistrado,
      }
    })
  } catch (error) {
    console.error("Error en auth de colaborador:", error)
    return NextResponse.json({ success: false, error: "Error en el servidor de autenticación" }, { status: 500 })
  }
}

// Endpoint GET para listar colaboradores de ejemplo para acceso rápido en la terminal
export async function GET() {
  const colaboradores = await obtenerColaboradores()
  const lista = colaboradores.map((c) => ({
    nomina: c.nomina,
    nombre: c.nombre,
    usuario: c.usuario,
    puesto: c.puesto,
    depto: c.depto,
    huellaId: c.huellaId,
    foto: generarAvatarBiometrico(c.nombre, c.nomina, c.genero)
  }))
  const huellaIds = colaboradores
    .map((c) => c.huellaId)
    .filter((id): id is string => Boolean(id && !id.startsWith("FP-")))
  return NextResponse.json({ success: true, colaboradores: lista, huellaIds })
}
