import { NextResponse } from 'next/server'
import { enviarPushATodos } from '@/lib/pushSender'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const version =
      body.version ||
      process.env.NEXT_PUBLIC_APP_VERSION ||
      process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ||
      'nueva versión'

    const mensaje =
      body.mensaje ||
      `Hay una nueva actualización disponible (${version}). Toca aquí para actualizar tu app ALTUS Checador.`

    const resultado = await enviarPushATodos({
      title: 'Actualización disponible — ALTUS Checador',
      body: mensaje,
      type: 'APP_UPDATE',
      tag: 'altus-app-update',
      url: '/?update=1',
    })

    return NextResponse.json({
      success: true,
      mensaje: 'Notificación de actualización enviada a las apps instaladas',
      resultado,
    })
  } catch (error) {
    console.error('Error enviando push de actualización:', error)
    return NextResponse.json(
      { success: false, error: 'Error al enviar notificación de actualización' },
      { status: 500 }
    )
  }
}
