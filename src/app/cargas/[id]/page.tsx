'use client';

import Breadcrumbs from '@/components/Breadcrumbs';
import DataTable, { Column } from '@/components/DataTable';
import { FiCalendar, FiChevronLeft, FiDatabase, FiFile } from '@/components/icons';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, ListGroup, Row, Spinner } from 'react-bootstrap';

interface Carga {
  id: string;
  fecha_carga: string;
  nombre_archivo: string;
  total_registros: number;
  estado: 'procesando' | 'completado' | 'error';
  mensaje_error?: string;
  created_at: string;
  updated_at: string;
}

interface Estudiante {
  id: number;
  RUT: string;
  DV: string;
  AP_PATERNO?: string;
  AP_MATERNO?: string;
  NOM1?: string;
  NOM2?: string;
  CARRERA?: string;
  FACULTAD?: string;
  ESTADO?: string;
}

export default function CargaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const cargaId = params.id as string;

  const [carga, setCarga] = useState<Carga | null>(null);
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
  const [totalEstudiantes, setTotalEstudiantes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    limite: 100,
    desplazamiento: 0,
    currentPage: 1,
  });

  const fetchCargaDetail = async (page: number = 1) => {
    setLoading(true);
    setError(null);

    try {
      const desplazamiento = (page - 1) * pagination.limite;
      const response = await fetch(
        `/api/cargas/${cargaId}?limit=${pagination.limite}&offset=${desplazamiento}`
      );

      if (!response.ok) {
        throw new Error('Error al cargar los detalles de la carga');
      }

      const data = await response.json();
      setCarga(data.carga);
      setEstudiantes(data.estudiantes);
      setTotalEstudiantes(data.totalEstudiantes);
      setPagination({
        ...pagination,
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
    fetchCargaDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargaId]);

  const handlePageChange = (page: number) => {
    fetchCargaDetail(page);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEstadoBadge = (estado: Carga['estado']) => {
    switch (estado) {
      case 'completado':
        return <Badge bg="success">Completado</Badge>;
      case 'procesando':
        return <Badge bg="warning">Procesando</Badge>;
      case 'error':
        return <Badge bg="danger">Error</Badge>;
      default:
        return <Badge bg="secondary">Desconocido</Badge>;
    }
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
      key: 'FACULTAD',
      label: 'Facultad',
      render: (value) => value || '-',
    },
    {
      key: 'ESTADO',
      label: 'Estado',
      render: (value) => value || '-',
      width: '100px',
    },
  ];

  const breadcrumbItems = [
    { label: 'Inicio', href: '/' },
    { label: 'Carga de Datos', href: '/carga-datos' },
    { label: 'Historial de Cargas', href: '/cargas' },
    { label: 'Detalle', active: true },
  ];

  if (loading && !carga) {
    return (
      <Container fluid>
        <Breadcrumbs items={breadcrumbItems} />
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </Spinner>
          <p className="mt-3 text-muted">Cargando detalles...</p>
        </div>
      </Container>
    );
  }

  if (error || !carga) {
    return (
      <Container fluid>
        <Breadcrumbs items={breadcrumbItems} />
        <div className="alert alert-danger mt-4">
          {error || 'Carga no encontrada'}
        </div>
        <Button variant="primary" size="sm" onClick={() => router.push('/cargas')}>
          <FiChevronLeft className="me-2" />
          Volver al Historial
        </Button>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Breadcrumbs items={breadcrumbItems} />
      
      <Row className="mb-2">
        <Col>
          <Button
            variant="outline-secondary"
            onClick={() => router.push('/cargas')}
            className="mb-2"
            size="sm"
          >
            <FiChevronLeft className="me-2" />
            Volver al Historial
          </Button>
          <h1 className="h4 mb-1">Detalle de Carga</h1>
          <p className="text-muted">Información detallada de la importación</p>
        </Col>
      </Row>

      <Row className="mb-2">
        <Col lg={3}>
          <Card className="mb-2">
            <Card.Header className="bg-primary text-white py-2">
              <FiFile className="me-2" />
              <strong>Información de la Carga</strong>
            </Card.Header>
            <ListGroup variant="flush">
              <ListGroup.Item>
                <strong>ID:</strong>
                <br />
                <code className="small">{carga.id}</code>
              </ListGroup.Item>
              <ListGroup.Item>
                <div className="d-flex align-items-center">
                  <FiCalendar className="me-2 text-muted" />
                  <div>
                    <strong>Fecha de Carga</strong>
                    <br />
                    {formatDate(carga.fecha_carga)}
                  </div>
                </div>
              </ListGroup.Item>
              <ListGroup.Item>
                <strong>Archivo:</strong>
                <br />
                {carga.nombre_archivo}
              </ListGroup.Item>
              <ListGroup.Item>
                <strong>Total Registros:</strong>
                <br />
                <span className="badge bg-info fs-6">
                  {carga.total_registros.toLocaleString()}
                </span>
              </ListGroup.Item>
              <ListGroup.Item>
                <strong>Estado:</strong>
                <br />
                {getEstadoBadge(carga.estado)}
              </ListGroup.Item>
              {carga.mensaje_error && (
                <ListGroup.Item>
                  <strong>Mensaje de Error:</strong>
                  <br />
                  <span className="text-danger small">{carga.mensaje_error}</span>
                </ListGroup.Item>
              )}
            </ListGroup>
          </Card>

          <Card>
            <Card.Header className="bg-success text-white py-2">
              <FiDatabase className="me-2" />
              <strong>Estadísticas</strong>
            </Card.Header>
            <Card.Body className="text-center py-2">
              <h2 className="h3 mb-1">{totalEstudiantes.toLocaleString()}</h2>
              <p className="text-muted mb-0 small">Estudiantes en esta carga</p>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={9}>
          <Card className="shadow-sm">
            <Card.Header>
              <strong>Estudiantes Importados</strong>
            </Card.Header>
            <Card.Body>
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
                totalItems={totalEstudiantes}
                itemsPerPage={pagination.limite}
                onPageChange={handlePageChange}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
