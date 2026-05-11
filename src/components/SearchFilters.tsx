'use client';

import { FormEvent, useState } from 'react';
import { Button, Card, Col, Form, Row } from 'react-bootstrap';
import { FiRefreshCw, FiSearch } from './icons';

export interface SearchFilters {
  rut?: string;
  nombre?: string;
  facultad?: string;
  carrera?: string;
  estado?: string;
}

interface SearchFiltersProps {
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
}

export default function SearchFiltersComponent({
  onSearch,
  loading = false,
}: SearchFiltersProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    rut: '',
    nombre: '',
    facultad: '',
    carrera: '',
    estado: '',
  });

  const handleChange = (field: keyof SearchFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Filtrar valores vacíos
    const activeFilters: SearchFilters = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value.trim() !== '') {
        activeFilters[key as keyof SearchFilters] = value.trim();
      }
    });

    onSearch(activeFilters);
  };

  const handleReset = () => {
    const emptyFilters: SearchFilters = {
      rut: '',
      nombre: '',
      facultad: '',
      carrera: '',
      estado: '',
    };
    setFilters(emptyFilters);
    onSearch({});
  };

  return (
    <Card className="shadow-sm mb-2">
      <Card.Body className="py-2">
        <h6 className="mb-2">
          <FiSearch className="me-2" />
          Filtros de Búsqueda
        </h6>
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6} lg={4} className="mb-2">
              <Form.Group>
                <Form.Label>RUT</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: 12345678"
                  value={filters.rut}
                  onChange={(e) => handleChange('rut', e.target.value)}
                  disabled={loading}
                  size="sm"
                />
                <Form.Text className="text-muted">
                  Sin puntos ni guión
                </Form.Text>
              </Form.Group>
            </Col>

            <Col md={6} lg={4} className="mb-2">
              <Form.Group>
                <Form.Label>Nombre o Apellido</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Buscar por nombre..."
                  value={filters.nombre}
                  onChange={(e) => handleChange('nombre', e.target.value)}
                  disabled={loading}
                  size="sm"
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4} className="mb-2">
              <Form.Group>
                <Form.Label>Facultad</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nombre de la facultad"
                  value={filters.facultad}
                  onChange={(e) => handleChange('facultad', e.target.value)}
                  disabled={loading}
                  size="sm"
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4} className="mb-2">
              <Form.Group>
                <Form.Label>Carrera</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Nombre de la carrera"
                  value={filters.carrera}
                  onChange={(e) => handleChange('carrera', e.target.value)}
                  disabled={loading}
                  size="sm"
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4} className="mb-2">
              <Form.Group>
                <Form.Label>Estado</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Estado del estudiante"
                  value={filters.estado}
                  onChange={(e) => handleChange('estado', e.target.value)}
                  disabled={loading}
                  size="sm"
                />
              </Form.Group>
            </Col>

            <Col md={12} lg={4} className="mb-2 d-flex align-items-end">
              <Button
                type="submit"
                variant="primary"
                className="me-2"
                disabled={loading}
                size="sm"
              >
                <FiSearch className="me-2" />
                Buscar
              </Button>
              <Button
                type="button"
                variant="outline-secondary"
                onClick={handleReset}
                disabled={loading}
                size="sm"
              >
                <FiRefreshCw className="me-2" />
                Limpiar
              </Button>
            </Col>
          </Row>
        </Form>
      </Card.Body>
    </Card>
  );
}
