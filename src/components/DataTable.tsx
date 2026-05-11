'use client';

import { Pagination, Table } from 'react-bootstrap';
import { FiChevronLeft, FiChevronRight } from './icons';

export interface Column<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: string;
  striped?: boolean;
  bordered?: boolean;
  hover?: boolean;
  responsive?: boolean;
  size?: 'sm' | undefined;
  
  // Paginación
  currentPage?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
  showPagination?: boolean;
}

export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  keyField,
  striped = true,
  bordered = false,
  hover = true,
  responsive = true,
  size,
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 50,
  onPageChange,
  showPagination = false,
}: DataTableProps<T>) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const renderPagination = () => {
    if (!showPagination || totalPages <= 1) {
      return null;
    }

    const items = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    // Botón anterior
    items.push(
      <Pagination.Prev
        key="prev"
        onClick={() => onPageChange && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <FiChevronLeft />
      </Pagination.Prev>
    );

    // Primera página
    if (startPage > 1) {
      items.push(
        <Pagination.Item
          key={1}
          onClick={() => onPageChange && onPageChange(1)}
        >
          1
        </Pagination.Item>
      );
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="ellipsis1" disabled />);
      }
    }

    // Páginas intermedias
    for (let page = startPage; page <= endPage; page++) {
      items.push(
        <Pagination.Item
          key={page}
          active={page === currentPage}
          onClick={() => onPageChange && onPageChange(page)}
        >
          {page}
        </Pagination.Item>
      );
    }

    // Última página
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(<Pagination.Ellipsis key="ellipsis2" disabled />);
      }
      items.push(
        <Pagination.Item
          key={totalPages}
          onClick={() => onPageChange && onPageChange(totalPages)}
        >
          {totalPages}
        </Pagination.Item>
      );
    }

    // Botón siguiente
    items.push(
      <Pagination.Next
        key="next"
        onClick={() => onPageChange && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <FiChevronRight />
      </Pagination.Next>
    );

    return (
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">
          Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} -{' '}
          {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} registros
        </div>
        <Pagination className="mb-0">{items}</Pagination>
      </div>
    );
  };

  if (data.length === 0) {
    return (
      <div className="text-center py-5 text-muted">
        <p>No hay datos para mostrar</p>
      </div>
    );
  }

  const TableContent = (
    <Table striped={striped} bordered={bordered} hover={hover} size={size}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} style={{ width: column.width }}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row[keyField]}>
            {columns.map((column) => (
              <td key={column.key}>
                {column.render
                  ? column.render(row[column.key], row)
                  : row[column.key] || '-'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );

  return (
    <div>
      {responsive ? (
        <div className="table-responsive">{TableContent}</div>
      ) : (
        TableContent
      )}
      {renderPagination()}
    </div>
  );
}
