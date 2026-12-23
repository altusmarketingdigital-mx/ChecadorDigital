import { NextResponse } from 'next/server'
import { obtenerNotificaciones } from '@/lib/notifications'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const nomina = (searchParams.get('nomina') || '').trim().toUpperCase()

    if (!nomina) {
      return NextResponse.json(
        { success: false, error: 'El número de nómina es requerido' },
        { status: 400 }
      )
    }

    const todas = await obtenerNotificaciones()
    const registros = todas
      .filter((n) => n.nomina.toUpperCase() === nomina)
      .map((n) => ({
        id: n.id,
        nomina: n.nomina,
        nombre: n.nombre,
        tipoRegistro: n.tipoRegistro,
        hora: n.hora,
        fecha: n.fecha,
        timestamp: n.timestamp,
      }))

    return NextResponse.json({
      success: true,
      total: registros.length,
      registros,
    })
  } catch (error) {
    console.error('Error consultando registros del trabajador:', error)
    return NextResponse.json(
      { success: false, error: 'Error al consultar registros' },
      { status: 500 }
    )
  }
}
