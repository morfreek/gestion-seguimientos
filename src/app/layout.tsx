import Navigation from "@/components/Navigation";
import 'bootstrap/dist/css/bootstrap.min.css';
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gestión de Seguimiento Estudiantil",
  description: "Sistema de gestión y seguimiento de estudiantes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-bs-theme="light">
      <body>
        <Navigation />
        <main className="container-fluid py-2">
          {children}
        </main>
      </body>
    </html>
  );
}
