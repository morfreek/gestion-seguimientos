'use client';

import Breadcrumbs from '@/components/Breadcrumbs';
import FileUpload from '@/components/FileUpload';
import { FiAlertCircle, FiCheckCircle, FiDownload, FiEye, FiList } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert, Button, Card, Col, Container, ListGroup, Modal, Pagination, Row } from 'react-bootstrap';

export default function ImportarPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
    setResult(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError(null);
    setResult(null);
  };

  const handleDownloadErrors = () => {
    if (!result || !result.detalles.errores) return;

    let content = '=== REPORTE DE ERRORES DE VALIDACIÓN ===\n\n';
    content += `Archivo: ${selectedFile?.name || 'N/A'}\n`;
    content += `Fecha: ${new Date().toLocaleString('es-CL')}\n\n`;
    content += `--- RESUMEN ---\n`;
    content += `Total de filas analizadas: ${result.detalles.totalFilas}\n`;
    content += `Filas con errores: ${result.detalles.errores.length}\n`;
    content += `Filas válidas: ${result.detalles.totalFilas - result.detalles.errores.length}\n\n`;
    content += `--- DETALLE DE ERRORES ---\n\n`;

    result.detalles.errores.forEach((error: any, idx: number) => {
      content += `${idx + 1}. FILA ${error.fila}:\n`;
      error.errores.forEach((err: string) => {
        content += `   - ${err}\n`;
      });
      content += '\n';
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `errores_validacion_${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (!selectedFile) {
      setError('Por favor selecciona un archivo');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/cargas/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      // Debug: ver qué datos estamos recibiendo
      console.log('Respuesta del API:', data);
      console.log('Detalles:', data.detalles);
      console.log('Errores:', data.detalles?.errores);

      // Si es error 422 (validación), mostrar el resultado con errores
      if (response.status === 422) {
        setResult(data);
      } else if (!response.ok) {
        // Otros errores (500, 400, etc.)
        throw new Error(data.error || data.mensaje || 'Error al importar archivo');
      } else {
        // Éxito
        setResult(data);
        
        if (data.exito) {
          // Redirigir a la página de detalle de carga después de 3 segundos
          setTimeout(() => {
            router.push(`/cargas`);
          }, 3000);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbItems = [
    { label: 'Inicio', href: '/' },
    { label: 'Carga de Datos', href: '/carga-datos' },
    { label: 'Importar Datos', active: true },
  ];

  return (
    <Container fluid>
      <Breadcrumbs items={breadcrumbItems} />
      
      <Row className="mb-2">
        <Col>
          <h1 className="h4 mb-1">Importar Datos desde Excel</h1>
          <p className="text-muted">
            Carga un archivo Excel con datos de estudiantes. El sistema validará
            automáticamente la estructura y los datos antes de importarlos.
          </p>
        </Col>
      </Row>

      <Row>
        <Col>
          <FileUpload
            onFileSelect={handleFileSelect}
            onClear={handleClear}
            loading={loading}
            error={error || undefined}
            selectedFile={selectedFile}
          />

          {selectedFile && !result && (
            <div className="mt-2 d-flex gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={handleImport}
                disabled={loading}
              >
                {loading ? 'Importando...' : 'Iniciar Importación'}
              </Button>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={handleClear}
                disabled={loading}
              >
                Cancelar
              </Button>
            </div>
          )}

          {result && (
            <Card className="mt-2">
              <Card.Body className="py-2">
                {result.exito ? (
                  <>
                    <div className="d-flex align-items-center mb-2">
                      <FiCheckCircle size={28} className="text-success me-2" />
                      <div>
                        <h5 className="mb-0">Importación Exitosa</h5>
                        <p className="text-muted mb-0">{result.mensaje}</p>
                      </div>
                    </div>

                    <ListGroup variant="flush">
                      <ListGroup.Item>
                        <strong>Total de filas procesadas:</strong>{' '}
                        {result.detalles.totalFilas}
                      </ListGroup.Item>
                      <ListGroup.Item>
                        <strong>Filas importadas:</strong>{' '}
                        <span className="text-success">
                          {result.detalles.filasImportadas}
                        </span>
                      </ListGroup.Item>
                      {result.detalles.filasConError > 0 && (
                        <ListGroup.Item>
                          <strong>Filas con errores:</strong>{' '}
                          <span className="text-warning">
                            {result.detalles.filasConError}
                          </span>
                        </ListGroup.Item>
                      )}
                      <ListGroup.Item>
                        <strong>Tiempo de procesamiento:</strong>{' '}
                        {(result.detalles.duracion / 1000).toFixed(2)}s
                      </ListGroup.Item>
                      <ListGroup.Item>
                        <strong>ID de Carga:</strong>{' '}
                        <code className="small">{result.cargaId}</code>
                      </ListGroup.Item>
                    </ListGroup>

                    {result.detalles.advertencias && result.detalles.advertencias.length > 0 && (
                      <Alert variant="warning" className="mt-3 mb-0">
                        <strong>Advertencias:</strong>
                        <ul className="mb-0 mt-2">
                          {result.detalles.advertencias.map((advertencia: string, idx: number) => (
                            <li key={idx}>{advertencia}</li>
                          ))}
                        </ul>
                      </Alert>
                    )}

                    <div className="mt-3">
                      <Button
                        variant="primary"
                        onClick={() => router.push('/cargas')}
                        size="sm"
                      >
                        <FiEye className="me-2" />
                        Ver Historial de Cargas
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex align-items-center mb-3">
                      <FiAlertCircle size={28} className="text-danger me-2" />
                      <div>
                        <h5 className="mb-0 text-danger">Error en la Importación</h5>
                        <p className="text-muted mb-0 small">{result.mensaje}</p>
                      </div>
                    </div>

                    {/* Debug: Verificar qué datos tenemos */}
                    {console.log('Result completo:', result)}
                    {console.log('Result.detalles:', result.detalles)}
                    
                    {/* Mostrar resumen básico si existe detalles */}
                    {result.detalles ? (
                      <Card className="mb-3 border-danger">
                        <Card.Header className="bg-danger bg-opacity-10 border-bottom border-danger">
                          <strong className="text-danger">📊 Resumen del Análisis</strong>
                        </Card.Header>
                        <Card.Body>
                          <Row className="text-center g-2">
                            <Col md={4}>
                              <div className="p-3 border rounded bg-light">
                                <div className="fs-3 fw-bold text-danger">
                                  {result.detalles.filasConError || result.detalles.filasInvalidas || 
                                   (result.detalles.errores ? result.detalles.errores.length : 0)}
                                </div>
                                <div className="small text-muted">Filas con Errores</div>
                              </div>
                            </Col>
                            <Col md={4}>
                              <div className="p-3 border rounded bg-light">
                                <div className="fs-3 fw-bold text-primary">{result.detalles.totalFilas || 0}</div>
                                <div className="small text-muted">Total Analizadas</div>
                              </div>
                            </Col>
                            <Col md={4}>
                              <div className="p-3 border rounded bg-light">
                                <div className="fs-3 fw-bold text-success">
                                  {result.detalles.filasImportadas || 0}
                                </div>
                                <div className="small text-muted">Filas Importadas</div>
                              </div>
                            </Col>
                          </Row>
                          
                          {result.detalles.errores && result.detalles.errores.length > 0 && (
                            <div className="mt-3 d-flex gap-2 justify-content-center">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                  setCurrentPage(1);
                                  setShowErrorModal(true);
                                }}
                              >
                                <FiList className="me-2" />
                                Ver Detalle de {result.detalles.errores.length.toLocaleString('es-CL')} Errores
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={handleDownloadErrors}
                              >
                                <FiDownload className="me-2" />
                                Descargar Reporte
                              </Button>
                            </div>
                          )}
                        </Card.Body>
                      </Card>
                    ) : (
                      <Alert variant="warning" className="mb-3">
                        <strong>⚠️ No se pudo obtener el resumen del análisis.</strong>
                        <br />
                        <small>Detalles no disponibles en la respuesta del servidor.</small>
                      </Alert>
                    )}

                    {result.detalles?.advertencias && result.detalles.advertencias.length > 0 && (
                      <Alert variant="warning" className="mb-2">
                        <strong>⚠️ Advertencias:</strong>
                        <ul className="mb-0 mt-2 small">
                          {result.detalles.advertencias.map((adv: string, idx: number) => (
                            <li key={idx}>{adv}</li>
                          ))}
                        </ul>
                      </Alert>
                    )}

                    <Button
                      variant="primary"
                      onClick={() => {
                        setResult(null);
                        setSelectedFile(null);
                        setError(null);
                        handleClear();
                      }}
                      className="mt-3"
                      size="sm"
                    >
                      Intentar de Nuevo
                    </Button>
                  </>
                )}
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <strong>Instrucciones</strong>
            </Card.Header>
            <Card.Body>
              <h6>Formato de Archivo</h6>
              <ul className="small">
                <li>Extensiones: .xlsx, .xls, .csv</li>
                <li>Tamaño máximo: 50MB</li>
                <li>Primera fila debe contener encabezados</li>
              </ul>

              <h6>Columnas Requeridas</h6>
              <ul className="small">
                <li><strong>RUT</strong> (sin puntos ni guión)</li>
                <li><strong>DV</strong> (dígito verificador)</li>
                <li>UA, FACULTAD, PLAN, ESTADO</li>
                <li>ANO_ING, AP_PATERNO, AP_MATERNO</li>
                <li>NOM1, NOM2</li>
                <li>CORREO_PERSONAL, CORREO_INSTIT</li>
                <li>SEXO, FECHA_NAC, COD_NACIONALIDAD</li>
                <li>TIPO_ESTUDIO, SEM_I, SEM_F</li>
                <li>CARRERA, SEDE, JORNADA</li>
                <li>DIRECCION, CEL, COMUNA</li>
                <li>ESTADO_CIVIL, EDAD</li>
              </ul>

              <h6>Validaciones</h6>
              <ul className="small">
                <li>RUT chileno válido (con dígito verificador)</li>
                <li>Formatos de correo electrónico válidos</li>
                <li>Datos obligatorios: RUT y DV</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal de Errores Detallados con Paginación */}
      <Modal 
        show={showErrorModal} 
        onHide={() => {
          setShowErrorModal(false);
          setCurrentPage(1);
        }}
        size="xl"
        centered
      >
        <Modal.Header closeButton className="bg-danger bg-opacity-10">
          <Modal.Title className="text-danger">
            <FiAlertCircle className="me-2" />
            Detalle de Errores de Validación
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {result?.detalles?.errores && result.detalles.errores.length > 0 ? (
            <>
              <Alert variant="info" className="mb-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <strong>📋 Total de errores encontrados:</strong> {result.detalles.errores.length.toLocaleString('es-CL')} filas con problemas
                    <br />
                    <small className="text-muted">
                      Mostrando {Math.min(itemsPerPage, result.detalles.errores.length)} errores por página. 
                      Use el botón "Descargar Reporte" para obtener un archivo con todos los errores.
                    </small>
                  </div>
                  <span className="badge bg-primary">
                    Página {currentPage} de {Math.ceil(result.detalles.errores.length / itemsPerPage)}
                  </span>
                </div>
              </Alert>

              <div className="list-group">
                {result.detalles.errores
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((error: any, idx: number) => {
                    const globalIdx = (currentPage - 1) * itemsPerPage + idx;
                    return (
                      <div key={globalIdx} className="list-group-item">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="mb-0">
                            <span className="badge bg-danger me-2">Fila {error.fila}</span>
                            <span className="text-muted small">
                              {error.errores?.length || 0} {error.errores?.length === 1 ? 'error' : 'errores'}
                            </span>
                          </h6>
                          <small className="text-muted">#{globalIdx + 1}</small>
                        </div>
                        <ul className="mb-0 small ps-3">
                          {error.errores?.map((err: string, errIdx: number) => {
                            // Separar mensaje de error y valor (si existe)
                            const partes = err.match(/^(.+?)(\(valor: .+\))$/);
                            if (partes) {
                              const mensaje = partes[1].trim();
                              const valor = partes[2];
                              return (
                                <li key={errIdx} className="text-danger mb-1">
                                  {mensaje} <code className="text-dark bg-warning bg-opacity-25 px-1">{valor}</code>
                                </li>
                              );
                            }
                            return <li key={errIdx} className="text-danger mb-1">{err}</li>;
                          })}
                        </ul>
                      </div>
                    );
                  })}
              </div>

              {/* Controles de Paginación */}
              {result.detalles.errores.length > itemsPerPage && (
                <div className="d-flex justify-content-center mt-3">
                  <Pagination size="sm">
                    <Pagination.First 
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    />
                    
                    {/* Mostrar páginas cercanas */}
                    {(() => {
                      const totalPages = Math.ceil(result.detalles.errores.length / itemsPerPage);
                      const pages = [];
                      const maxVisible = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                      let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                      
                      if (endPage - startPage < maxVisible - 1) {
                        startPage = Math.max(1, endPage - maxVisible + 1);
                      }
                      
                      if (startPage > 1) {
                        pages.push(
                          <Pagination.Item key={1} onClick={() => setCurrentPage(1)}>
                            1
                          </Pagination.Item>
                        );
                        if (startPage > 2) {
                          pages.push(<Pagination.Ellipsis key="ellipsis-start" disabled />);
                        }
                      }
                      
                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <Pagination.Item
                            key={i}
                            active={i === currentPage}
                            onClick={() => setCurrentPage(i)}
                          >
                            {i}
                          </Pagination.Item>
                        );
                      }
                      
                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pages.push(<Pagination.Ellipsis key="ellipsis-end" disabled />);
                        }
                        pages.push(
                          <Pagination.Item key={totalPages} onClick={() => setCurrentPage(totalPages)}>
                            {totalPages}
                          </Pagination.Item>
                        );
                      }
                      
                      return pages;
                    })()}
                    
                    <Pagination.Next 
                      onClick={() => setCurrentPage(prev => Math.min(Math.ceil(result.detalles.errores.length / itemsPerPage), prev + 1))}
                      disabled={currentPage === Math.ceil(result.detalles.errores.length / itemsPerPage)}
                    />
                    <Pagination.Last 
                      onClick={() => setCurrentPage(Math.ceil(result.detalles.errores.length / itemsPerPage))}
                      disabled={currentPage === Math.ceil(result.detalles.errores.length / itemsPerPage)}
                    />
                  </Pagination>
                </div>
              )}
            </>
          ) : (
            <Alert variant="warning">
              No se encontraron detalles de errores en la respuesta del servidor.
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button 
            variant="outline-danger" 
            size="sm" 
            onClick={handleDownloadErrors}
            disabled={!result?.detalles?.errores}
          >
            <FiDownload className="me-2" />
            Descargar Reporte Completo
          </Button>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setShowErrorModal(false)}
          >
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
