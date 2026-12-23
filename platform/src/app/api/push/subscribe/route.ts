import { NextResponse } from "next/server"
import {
  guardarSuscripcion,
  obtenerTotalSuscripciones,
  VAPID_PUBLIC_KEY,
  enviarPushATodos,
} from "@/lib/pushSender"

export async function GET() {
  return NextResponse.json({
    success: true,
    vapidPublicKey: VAPID_PUBLIC_KEY,
    totalSuscripciones: await obtenerTotalSuscripciones(),
  })
}

export async function POST(request: Request) {
  try {
    const subscription = await request.json()

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json(
        { success: false, error: "Objeto de suscripción inválido" },
        { status: 400 }
      )
    }

    const esNueva = await guardarSuscripcion(subscription)

    // Enviar notificación de bienvenida solo la primera vez que se registra este dispositivo
    if (esNueva) {
      try {
        await enviarPushATodos({
          title: "🔔 ALTUS: Push en Segundo Plano Conectado",
          body: "¡Listo! Recibirás notificaciones de asistencia y actualizaciones incluso con la app cerrada.",
          url: "/dashboard",
        })
      } catch (pushErr) {
        console.log("No se pudo enviar push inicial de prueba:", pushErr)
      }
    }

    return NextResponse.json({
      success: true,
      mensaje: "Dispositivo suscrito exitosamente a notificaciones push en segundo plano.",
      totalActivas: await obtenerTotalSuscripciones(),
    })
  } catch (error) {
    console.error("Error al procesar suscripción push:", error)
    return NextResponse.json(
      { success: false, error: "Error al guardar la suscripción push" },
      { status: 500 }
    )
  }
}
