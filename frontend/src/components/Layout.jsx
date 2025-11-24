// src/components/Layout.jsx
import React from "react";
import Sidebar from "./Sidebar";

const Layout = ({ children, header }) => {
  return (
    <div className="flex min-h-screen font-sans bg-gray-100">
      {/* Sidebar fijo */}
      <Sidebar />

      {/* Área principal */}
      <main className="flex-1 p-6 ml-64">
        {/* Header opcional */}
        {header && (
          <header className="mb-6">
            {header.title && (
              <h1 className="text-3xl font-bold text-gray-900">{header.title}</h1>
            )}
            {header.subtitle && (
              <p className="text-gray-500 mt-2">{header.subtitle}</p>
            )}
          </header>
        )}

        {/* Contenido de la página */}
        {children}
      </main>
    </div>
  );
};

export default Layout;
