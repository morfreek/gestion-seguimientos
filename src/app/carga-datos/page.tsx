'use client';

import Breadcrumbs from '@/components/Breadcrumbs';
import { FiDatabase, FiList, FiUpload, FiUsers } from '@/components/icons';
import { Card, Col, Container, Row } from 'react-bootstrap';

export default function CargaDatosPage() {
  const breadcrumbItems = [
    { label: 'Inicio', href: '/' },
    { label: 'Carga de Datos', active: true },
  ];

  return (
    <Container fluid>
      <Breadcrumbs items={breadcrumbItems} />
      
      <Row className="mb-2">
        <Col>
          <h1 className="h3 mb-1">
            <FiDatabase className="me-2" />
            Módulo de Carga de Datos
          </h1>
          <p className="text-muted small mb-0">
            Importa, gestiona y consulta información de estudiantes desde archivos Excel 
            con validación automática y trazabilidad completa
          </p>
        </Col>
      </Row>

      <Row className="g-3 mb-2">
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center py-3">
              <FiUpload size={40} className="text-primary mb-2" />
              <Card.Title className="h6 mb-2">Importar Datos</Card.Title>
              <Card.Text className="text-muted small mb-2">
                Carga archivos Excel con validación automática de estructura y datos
              </Card.Text>
              <a href="/importar" className="btn btn-primary btn-sm">Acceder al Módulo</a>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center py-3">
              <FiList size={40} className="text-success mb-2" />
              <Card.Title className="h6 mb-2">Historial de Cargas</Card.Title>
              <Card.Text className="text-muted small mb-2">
                Consulta todas las importaciones realizadas y su estado
              </Card.Text>
              <a href="/cargas" className="btn btn-success btn-sm">Ver Historial</a>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center py-3">
              <FiUsers size={40} className="text-info mb-2" />
              <Card.Title className="h6 mb-2">Buscar Estudiantes</Card.Title>
              <Card.Text className="text-muted small mb-2">
                Búsqueda avanzada con múltiples filtros y paginación
              </Card.Text>
              <a href="/estudiantes" className="btn btn-info btn-sm">Buscar Ahora</a>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-3">
        <Col md={6}>
          <Card className="h-100 bg-light border-0">
            <Card.Body className="py-2">
              <h6 className="mb-2">Estructura de Datos Esperada</h6>
              <p className="small text-muted mb-2">
                El módulo procesa archivos Excel (.xlsx, .xls, .csv) con las siguientes columnas:
              </p>
              <div className="mb-2">
                <h6 className="small text-uppercase text-muted mb-1">Campos Obligatorios</h6>
                <ul className="small mb-0">
                  <li><strong>RUT:</strong> Número de RUT sin puntos ni guión</li>
                  <li><strong>DV:</strong> Dígito verificador (0-9 o K)</li>
                </ul>
              </div>
              <div>
                <h6 className="small text-uppercase text-muted mb-1">Campos Opcionales</h6>
                <ul className="small mb-0">
                  <li><strong>Datos personales:</strong> Nombres, Apellidos, Fecha Nacimiento, Sexo, Estado Civil</li>
                  <li><strong>Datos académicos:</strong> Facultad, Carrera, Plan, Estado, Año Ingreso, Semestres</li>
                  <li><strong>Datos de contacto:</strong> Correos, Teléfono, Dirección, Comuna</li>
                </ul>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="h-100 bg-light border-0">
            <Card.Body className="py-2">
              <h6 className="mb-2">Características del Módulo</h6>
              <ul className="mb-0 small">
                <li className="mb-1">
                  <strong>Validación Automática:</strong> RUT chileno con dígito verificador y formato de correos
                </li>
                <li className="mb-1">
                  <strong>Procesamiento Eficiente:</strong> Manejo por lotes de archivos grandes (50K+ registros)
                </li>
                <li className="mb-1">
                  <strong>Trazabilidad Completa:</strong> Identificador único por carga y detalle de errores
                </li>
                <li className="mb-1">
                  <strong>Búsqueda Avanzada:</strong> Filtros múltiples con paginación eficiente
                </li>
                <li className="mb-1">
                  <strong>Almacenamiento Local:</strong> Base de datos SQLite con capacidad offline
                </li>
                <li>
                  <strong>Retroalimentación Detallada:</strong> Reportes de errores por fila con advertencias
                </li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mt-2">
        <Col>
          <Card className="border-warning bg-light">
            <Card.Body className="py-2">
              <h6 className="text-warning mb-1 small">
                <FiDatabase className="me-2" />
                Importante
              </h6>
              <p className="small mb-0">
                Los datos importados se almacenan localmente en tu equipo. Asegúrate de mantener 
                copias de seguridad de los archivos originales. Para más información sobre el formato 
                de datos y uso del módulo, consulta la documentación del sistema.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
