'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { FiDatabase, FiHome } from './icons';

export default function Navigation() {
  const pathname = usePathname();
  
  // Determinar si estamos en alguna página del módulo de carga de datos
  const isInCargaDatosModule = pathname.startsWith('/carga-datos') || 
                                pathname.startsWith('/importar') || 
                                pathname.startsWith('/cargas') || 
                                pathname.startsWith('/estudiantes');

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container fluid>
        <Navbar.Brand as={Link} href="/">
          <FiHome className="me-2" />
          Gestión Seguimiento
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link
              as={Link}
              href="/carga-datos"
              active={isInCargaDatosModule}
              className="d-flex align-items-center"
            >
              <FiDatabase className="me-2" />
              Carga de Datos
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

