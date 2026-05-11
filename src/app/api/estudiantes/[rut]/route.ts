import { estudianteQueries } from '@/lib/db/queries';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/estudiantes/[rut]
 * Busca estudiantes por RUT
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ rut: string }> }
) {
  try {
    const { rut } = await params;

    if (!rut) {
      return NextResponse.json(
        { error: 'RUT no proporcionado' },
        { status: 400 }
      );
    }

    // Buscar estudiantes con este RUT
    const estudiantes = estudianteQueries.findByRut(rut);

    if (estudiantes.length === 0) {
      return NextResponse.json(
        { error: 'No se encontraron estudiantes con este RUT' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      estudiantes,
      total: estudiantes.length,
    });
  } catch (error) {
    console.error('Error al buscar estudiante por RUT:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}
