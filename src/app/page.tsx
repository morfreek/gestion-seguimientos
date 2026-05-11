'use client';

import { FiDatabase, FiList, FiUpload, FiUsers } from '@/components/icons';
import { Card, Col, Container, Row } from 'react-bootstrap';

export default function Home() {
  return (
    <Container fluid>
      <Row className="mb-2">
        <Col>
          <h1 className="h3 mb-1">Sistema de Gestión de Seguimiento Estudiantil</h1>
          <p className="text-muted small mb-0">
            Plataforma integral para la gestión administrativa y seguimiento académico
          </p>
        </Col>
      </Row>

      <Row className="g-2 mb-2">
        <Col>
          <Card className="border-primary">
            <Card.Body className="py-2">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-flex align-items-center">
                  <FiDatabase size={36} className="text-primary me-2" />
                  <div>
                    <h5 className="mb-0">Módulo de Carga de Datos</h5>
                    <p className="text-muted small mb-0">
                      Importación, gestión y consulta de información estudiantil
                    </p>
                  </div>
                </div>
                <a href="/carga-datos" className="btn btn-primary btn-sm">
                  Acceder al Módulo
                </a>
              </div>
              
              <Row className="g-2">
                <Col md={4}>
                  <div className="d-flex align-items-start">
                    <FiUpload className="text-primary me-2 mt-1" size={18} />
                    <div>
                      <strong className="small">Importar Datos</strong>
                      <p className="small text-muted mb-0">Carga archivos Excel con validación automática</p>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="d-flex align-items-start">
                    <FiList className="text-success me-2 mt-1" size={18} />
                    <div>
                      <strong className="small">Historial Completo</strong>
                      <p className="small text-muted mb-0">Trazabilidad de todas las cargas</p>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="d-flex align-items-start">
                    <FiUsers className="text-info me-2 mt-1" size={18} />
                    <div>
                      <strong className="small">Búsqueda Avanzada</strong>
                      <p className="small text-muted mb-0">Filtros múltiples con paginación</p>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

