'use client';

import Breadcrumbs from '@/components/Breadcrumbs';
import DataTable, { Column } from '@/components/DataTable';
import { FiCalendar, FiEye, FiRefreshCw } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge, Button, Col, Container, Row, Spinner } from 'react-bootstrap';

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

export default function CargasPage() {
  const router = useRouter();
  const [cargas, setCargas] = useState<Carga[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    limite: 50,
    desplazamiento: 0,
    currentPage: 1,
  });

  const fetchCargas = async (page: number = 1) => {
    setLoading(true);
    setError(null);

    try {
      const desplazamiento = (page - 1) * pagination.limite;
      const response = await fetch(
        `/api/cargas?limit=${pagination.limite}&offset=${desplazamiento}`
      );

      if (!response.ok) {
        throw new Error('Error al cargar el historial');
      }

      const data = await response.json();
      setCargas(data.cargas);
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
    fetchCargas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePageChange = (page: number) => {
    fetchCargas(page);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-CL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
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

  const columns: Column<Carga>[] = [
    {
      key: 'fecha_carga',
      label: 'Fecha',
      render: (value) => (
        <div className="d-flex align-items-center">
          <FiCalendar className="me-2 text-muted" />
          {formatDate(value)}
        </div>
      ),
      width: '180px',
    },
    {
      key: 'nombre_archivo',
      label: 'Archivo',
      render: (value) => <strong>{value}</strong>,
    },
    {
      key: 'total_registros',
      label: 'Registros',
      render: (value) => (
        <span className="badge bg-info">{value.toLocaleString()}</span>
      ),
      width: '100px',
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (value) => getEstadoBadge(value),
      width: '120px',
    },
    {
      key: 'id',
      label: 'Acciones',
      render: (value, row) => (
        <Button
          variant="outline-primary"
          size="sm"
          onClick={() => router.push(`/cargas/${value}`)}
        >
          <FiEye className="me-1" />
          Ver Detalle
        </Button>
      ),
      width: '150px',
    },
  ];

  const breadcrumbItems = [
    { label: 'Inicio', href: '/' },
    { label: 'Carga de Datos', href: '/carga-datos' },
    { label: 'Historial de Cargas', active: true },
  ];

  return (
    <Container fluid>
      <Breadcrumbs items={breadcrumbItems} />
      
      <Row className="mb-2">
        <Col md={8}>
          <h1 className="h4 mb-1">Historial de Cargas</h1>
          <p className="text-muted">
            Listado de todas las importaciones realizadas
          </p>
        </Col>
        <Col md={4} className="d-flex align-items-center justify-content-end">
          <Button
            variant="outline-primary"
            onClick={() => fetchCargas(pagination.currentPage)}
            disabled={loading}
            size="sm"
          >
            <FiRefreshCw className="me-2" />
            Actualizar
          </Button>
        </Col>
      </Row>

      {error && (
        <Row className="mb-2">
          <Col>
            <div className="alert alert-danger">{error}</div>
          </Col>
        </Row>
      )}

      {loading && cargas.length === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </Spinner>
          <p className="mt-3 text-muted">Cargando historial...</p>
        </div>
      ) : (
        <Row>
          <Col>
            <DataTable
              columns={columns}
              data={cargas}
              keyField="id"
              striped
              hover
              responsive
              showPagination
              currentPage={pagination.currentPage}
              totalItems={pagination.total}
              itemsPerPage={pagination.limite}
              onPageChange={handlePageChange}
            />
          </Col>
        </Row>
      )}
    </Container>
  );
}
