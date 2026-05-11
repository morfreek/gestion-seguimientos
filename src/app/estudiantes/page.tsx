'use client';

import Breadcrumbs from '@/components/Breadcrumbs';
import DataTable, { Column } from '@/components/DataTable';
import SearchFiltersComponent, { SearchFilters } from '@/components/SearchFilters';
import { FiUser, FiX } from '@/components/icons';
import { useEffect, useState } from 'react';
import { Button, Col, Container, ListGroup, Modal, Row, Spinner } from 'react-bootstrap';

interface Estudiante {
  id: number;
  carga_id: string;
  RUT: string;
  DV: string;
  UA?: string;
  FACULTAD?: string;
  PLAN?: string;
  ESTADO?: string;
  ANO_ING?: string;
  AP_PATERNO?: string;
  AP_MATERNO?: string;
  NOM1?: string;
  NOM2?: string;
  CORREO_PERSONAL?: string;
  CORREO_INSTIT?: string;
  CEL?: string;
  DIRECCION?: string;
  COMUNA?: string;
  SEXO?: string;
  FECHA_NAC?: string;
  COD_NACIONALIDAD?: string;
  ESTADO_CIVIL?: string;
  EDAD?: string;
  TIPO_ESTUDIO?: string;
  SEM_I?: string;
  SEM_F?: string;
  CARRERA?: string;
  SEDE?: string;
  JORNADA?: string;
  created_at?: string;
}

export default function EstudiantesPage() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    limite: 100,
    desplazamiento: 0,
    currentPage: 1,
  });
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});

  const fetchEstudiantes = async (filters: SearchFilters, page: number = 1) => {
    setLoading(true);
    setError(null);

    try {
      const desplazamiento = (page - 1) * pagination.limite;
      const params = new URLSearchParams({
        limit: pagination.limite.toString(),
        offset: desplazamiento.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v != null && v !== '')
        ),
      });

      const response = await fetch(`/api/estudiantes?${params}`);

      if (!response.ok) {
        throw new Error('Error al buscar estudiantes');
      }

      const data = await response.json();
      setEstudiantes(data.estudiantes);
      setPagination({
        ...pagination,
        total: data.paginacion.total,
        desplazamiento,
        currentPage: page,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstudiantes({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (filters: SearchFilters) => {
    setActiveFilters(filters);
    fetchEstudiantes(filters, 1);
  };

  const handlePageChange = (page: number) => {
    fetchEstudiantes(activeFilters, page);
  };

  const handleRowClick = (estudiante: Estudiante) => {
    setSelectedEstudiante(estudiante);
    setShowModal(true);
  };

  const columns: Column<Estudiante>[] = [
    {
      key: 'RUT',
      label: 'RUT',
      render: (value, row) => `${value}-${row.DV}`,
      width: '120px',
    },
    {
      key: 'AP_PATERNO',
      label: 'Apellido Paterno',
      render: (value) => value || '-',
    },
    {
      key: 'AP_MATERNO',
      label: 'Apellido Materno',
      render: (value) => value || '-',
    },
    {
      key: 'NOM1',
      label: 'Nombres',
      render: (value, row) => {
        const nombres = [value, row.NOM2].filter(Boolean).join(' ');
        return nombres || '-';
      },
    },
    {
      key: 'CARRERA',
      label: 'Carrera',
      render: (value) => value || '-',
    },
    {
      key: 'ESTADO',
      label: 'Estado',
      render: (value) => value || '-',
      width: '100px',
    },
    {
      key: 'id',
      label: 'Acciones',
      render: (value, row) => (
        <Button
          variant="outline-info"
          size="sm"
          onClick={() => handleRowClick(row)}
        >
          <FiUser className="me-1" />
          Ver
        </Button>
      ),
      width: '100px',
    },
  ];

  const breadcrumbItems = [
    { label: 'Inicio', href: '/' },
    { label: 'Carga de Datos', href: '/carga-datos' },
    { label: 'Buscar Estudiantes', active: true },
  ];

  return (
    <Container fluid>
      <Breadcrumbs items={breadcrumbItems} />
      
      <Row className="mb-2">
        <Col>
          <h1 className="h4 mb-1">Búsqueda de Estudiantes</h1>
          <p className="text-muted">
            Busca y filtra estudiantes por diferentes criterios
          </p>
        </Col>
      </Row>

      <Row>
        <Col>
          <SearchFiltersComponent onSearch={handleSearch} loading={loading} />
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <div className="alert alert-danger">{error}</div>
          </Col>
        </Row>
      )}

      {loading && estudiantes.length === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Buscando...</span>
          </Spinner>
          <p className="mt-3 text-muted">Buscando estudiantes...</p>
        </div>
      ) : (
        <Row>
          <Col>
            <DataTable
              columns={columns}
              data={estudiantes}
              keyField="id"
              striped
              hover
              responsive
              size="sm"
              showPagination
              currentPage={pagination.currentPage}
              totalItems={pagination.total}
              itemsPerPage={pagination.limite}
              onPageChange={handlePageChange}
            />
          </Col>
        </Row>
      )}

      {/* Modal de detalle del estudiante */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <FiUser className="me-2" />
            Detalle del Estudiante
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedEstudiante && (
            <>
              <h5 className="mb-3">Información Personal</h5>
              <ListGroup variant="flush" className="mb-4">
                <ListGroup.Item>
                  <strong>RUT:</strong> {selectedEstudiante.RUT}-{selectedEstudiante.DV}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Nombre Completo:</strong>{' '}
                  {[
                    selectedEstudiante.NOM1,
                    selectedEstudiante.NOM2,
                    selectedEstudiante.AP_PATERNO,
                    selectedEstudiante.AP_MATERNO,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Fecha de Nacimiento:</strong> {selectedEstudiante.FECHA_NAC || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Edad:</strong> {selectedEstudiante.EDAD || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Sexo:</strong> {selectedEstudiante.SEXO || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Estado Civil:</strong> {selectedEstudiante.ESTADO_CIVIL || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Nacionalidad:</strong> {selectedEstudiante.COD_NACIONALIDAD || '-'}
                </ListGroup.Item>
              </ListGroup>

              <h5 className="mb-3">Información de Contacto</h5>
              <ListGroup variant="flush" className="mb-4">
                <ListGroup.Item>
                  <strong>Correo Personal:</strong> {selectedEstudiante.CORREO_PERSONAL || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Correo Institucional:</strong> {selectedEstudiante.CORREO_INSTIT || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Teléfono:</strong> {selectedEstudiante.CEL || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Dirección:</strong> {selectedEstudiante.DIRECCION || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Comuna:</strong> {selectedEstudiante.COMUNA || '-'}
                </ListGroup.Item>
              </ListGroup>

              <h5 className="mb-3">Información Académica</h5>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <strong>UA:</strong> {selectedEstudiante.UA || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Facultad:</strong> {selectedEstudiante.FACULTAD || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Carrera:</strong> {selectedEstudiante.CARRERA || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Plan:</strong> {selectedEstudiante.PLAN || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Estado:</strong> {selectedEstudiante.ESTADO || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Año de Ingreso:</strong> {selectedEstudiante.ANO_ING || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Tipo de Estudio:</strong> {selectedEstudiante.TIPO_ESTUDIO || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Semestre Inicio:</strong> {selectedEstudiante.SEM_I || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Semestre Fin:</strong> {selectedEstudiante.SEM_F || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Sede:</strong> {selectedEstudiante.SEDE || '-'}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Jornada:</strong> {selectedEstudiante.JORNADA || '-'}
                </ListGroup.Item>
              </ListGroup>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)} size="sm">
            <FiX className="me-2" />
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
