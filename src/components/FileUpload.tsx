'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Alert, Button, Card, ProgressBar } from 'react-bootstrap';
import { FiAlertCircle, FiCheckCircle, FiFile, FiUpload, FiX } from './icons';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onClear?: () => void;
  accept?: string;
  maxSizeMB?: number;
  loading?: boolean;
  progress?: number;
  error?: string;
  success?: string;
  selectedFile?: File | null;
}

export default function FileUpload({
  onFileSelect,
  onClear,
  accept = '.xlsx,.xls,.csv',
  maxSizeMB = 50,
  loading = false,
  progress = 0,
  error,
  success,
  selectedFile: externalSelectedFile,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Usar el archivo del prop si existe, sino usar null
  const selectedFile = externalSelectedFile ?? null;

  const validateFile = (file: File): string | null => {
    // Validar extensión
    const validExtensions = accept.split(',').map((ext) => ext.trim());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      return `Formato de archivo no válido. Permitidos: ${accept}`;
    }

    // Validar tamaño
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      return `El archivo es demasiado grande. Máximo: ${maxSizeMB}MB`;
    }

    return null;
  };

  const handleFileChange = (file: File) => {
    const validationError = validateFile(file);
    
    if (validationError) {
      alert(validationError);
      return;
    }

    onFileSelect(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  };

  const handleClear = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onClear) {
      onClear();
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="shadow-sm">
      <Card.Body>
        {error && (
          <Alert variant="danger" dismissible className="mb-3">
            <FiAlertCircle className="me-2" />
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" dismissible className="mb-3">
            <FiCheckCircle className="me-2" />
            {success}
          </Alert>
        )}

        <div
          className={`border border-2 rounded p-5 text-center ${
            isDragging ? 'border-primary bg-light' : 'border-secondary'
          } ${loading ? 'opacity-50' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{ cursor: loading ? 'not-allowed' : 'pointer' }}
          onClick={!loading ? handleClick : undefined}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            disabled={loading}
            style={{ display: 'none' }}
          />

          {!selectedFile ? (
            <>
              <FiUpload size={48} className="text-secondary mb-3" />
              <h5>Arrastra tu archivo aquí</h5>
              <p className="text-muted mb-3">
                o haz clic para seleccionar
              </p>
              <p className="small text-muted">
                Formatos: {accept} | Tamaño máximo: {maxSizeMB}MB
              </p>
            </>
          ) : (
            <>
              <FiFile size={48} className="text-primary mb-3" />
              <h6 className="mb-2">{selectedFile.name}</h6>
              <p className="small text-muted mb-3">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
              {!loading && (
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                >
                  <FiX className="me-2" />
                  Eliminar archivo
                </Button>
              )}
            </>
          )}
        </div>

        {loading && progress > 0 && (
          <div className="mt-3">
            <small className="text-muted">Procesando...</small>
            <ProgressBar
              now={progress}
              label={`${progress}%`}
              animated
              striped
              className="mt-2"
            />
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
