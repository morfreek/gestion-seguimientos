import { estudianteQueries } from '@/lib/db/queries';
import { servicioImportacion } from '@/lib/services/importService';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/cargas/[id]
 * Obtiene detalles de una carga específica
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cargaId } = await params;

    // Obtener estadísticas de la carga
    const estadisticas = servicioImportacion.obtenerEstadisticasCarga(cargaId);

    if (!estadisticas.carga) {
      return NextResponse.json(
        { error: 'Carga no encontrada' },
        { status: 404 }
      );
    }

    // Obtener parámetros de paginación para estudiantes
    const searchParams = request.nextUrl.searchParams;
    const limite = parseInt(searchParams.get('limit') || '100');
    const desplazamiento = parseInt(searchParams.get('offset') || '0');

    // Obtener estudiantes de esta carga
    const estudiantes = estudianteQueries.findByCargaId(cargaId, limite, desplazamiento);

    return NextResponse.json({
      carga: estadisticas.carga,
      totalEstudiantes: estadisticas.totalEstudiantes,
      estudiantes,
      paginacion: {
        limite,
        desplazamiento,
        hayMas: desplazamiento + limite < estadisticas.totalEstudiantes,
      },
    });
  } catch (error) {
    console.error('Error al obtener carga:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cargas/[id]
 * Elimina una carga y todos sus estudiantes
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cargaId } = await params;

    // Verificar que la carga existe
    const carga = servicioImportacion.obtenerCarga(cargaId);
    if (!carga) {
      return NextResponse.json(
        { error: 'Carga no encontrada' },
        { status: 404 }
      );
    }

    // Eliminar carga
    servicioImportacion.eliminarCarga(cargaId);

    return NextResponse.json({
      exito: true,
      mensaje: 'Carga eliminada correctamente',
    });
  } catch (error) {
    console.error('Error al eliminar carga:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}
