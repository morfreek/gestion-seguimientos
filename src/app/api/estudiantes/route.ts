import { estudianteQueries } from '@/lib/db/queries';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/estudiantes
 * Busca estudiantes con filtros y paginación
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parámetros de búsqueda
    const rut = searchParams.get('rut') || undefined;
    const nombre = searchParams.get('nombre') || undefined;
    const facultad = searchParams.get('facultad') || undefined;
    const carrera = searchParams.get('carrera') || undefined;
    const estado = searchParams.get('estado') || undefined;

    // Parámetros de paginación
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Validar parámetros
    if (limit < 1 || limit > 500) {
      return NextResponse.json(
        { error: 'El límite debe estar entre 1 y 500' },
        { status: 400 }
      );
    }

    if (offset < 0) {
      return NextResponse.json(
        { error: 'El offset debe ser mayor o igual a 0' },
        { status: 400 }
      );
    }

    // Buscar estudiantes
    const estudiantes = estudianteQueries.search({
      rut,
      nombre,
      facultad,
      carrera,
      estado,
      limit,
      offset,
    });

    // Contar total
    const total = estudianteQueries.count({
      rut,
      nombre,
      facultad,
      carrera,
      estado,
    });

    return NextResponse.json({
      estudiantes,
      paginacion: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
      filtros: {
        rut,
        nombre,
        facultad,
        carrera,
        estado,
      },
    });
  } catch (error) {
    console.error('Error al buscar estudiantes:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        mensaje: error instanceof Error ? error.message : 'Error desconocido',
      },
      { status: 500 }
    );
  }
}
