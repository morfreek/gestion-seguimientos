import { servicioImportacion } from '@/lib/services/importService';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/cargas
 * Lista todas las cargas con paginación
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limite = parseInt(searchParams.get('limit') || '50');
    const desplazamiento = parseInt(searchParams.get('offset') || '0');

    // Validar parámetros
    if (limite < 1 || limite > 100) {
      return NextResponse.json(
        { error: 'El límite debe estar entre 1 y 100' },
        { status: 400 }
      );
    }

    if (desplazamiento < 0) {
      return NextResponse.json(
        { error: 'El offset debe ser mayor o igual a 0' },
        { status: 400 }
      );
    }

    // Obtener cargas
    const cargas = servicioImportacion.listarCargas(limite, desplazamiento);
    const total = servicioImportacion.contarCargas();

    return NextResponse.json({
      cargas,
      paginacion: {
        total,
        limite,
        desplazamiento,
        hayMas: desplazamiento + limite < total,
      },
    });
  } catch (error) {
    console.error('Error al listar cargas:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}
