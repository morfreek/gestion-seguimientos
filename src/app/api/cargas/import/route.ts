import { servicioImportacion } from '@/lib/services/importService';
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/cargas/import
 * Importa un archivo Excel con datos de estudiantes
 */
export async function POST(request: NextRequest) {
  try {
    // Obtener el archivo del FormData
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileName = file.name.toLowerCase();
    const hasValidExtension = validExtensions.some((ext) => fileName.endsWith(ext));

    if (!hasValidExtension) {
      return NextResponse.json(
        {
          error: 'Formato de archivo no válido',
          detalles: 'Solo se permiten archivos .xlsx, .xls o .csv',
        },
        { status: 400 }
      );
    }

    // Convertir File a Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Importar archivo (con lógica todo o nada)
    const resultado = await servicioImportacion.importarDesdeBuffer(
      buffer,
      file.name,
      {
        tamanioLote: 1000,
      }
    );

    if (resultado.exito) {
      return NextResponse.json({
        exito: true,
        mensaje: resultado.mensaje,
        cargaId: resultado.cargaId,
        detalles: resultado.detalles,
      });
    } else {
      return NextResponse.json(
        {
          exito: false,
          mensaje: resultado.mensaje,
          cargaId: resultado.cargaId,
          detalles: resultado.detalles,
        },
        { status: 422 } // Unprocessable Entity
      );
    }
  } catch (error) {
    console.error('Error en importación:', error);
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
 * OPTIONS /api/cargas/import
 * CORS preflight
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
