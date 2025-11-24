// src/pages/Ventas.jsx
import React, { useEffect, useState } from "react";
import { getListadoVentas } from "../services/api";
import Layout from "../components/Layout";

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [expandida, setExpandida] = useState({});
  const [pagina, setPagina] = useState(1);
  const [porPagina] = useState(10);

  // filtros
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  useEffect(() => {
    getListadoVentas()
      .then((data) => setVentas(data))
      .catch((err) => console.error(err));
  }, []);

  const toggleExpand = (idVenta) => {
    setExpandida((prev) => ({ ...prev, [idVenta]: !prev[idVenta] }));
  };

  // cuando cambian los filtros, volvemos a la primera página automáticamente
  useEffect(() => {
    setPagina(1);
  }, [fechaInicio, fechaFin]);

  // --- aplicar filtro (cliente) ---
  const ventasFiltradas = ventas.filter((venta) => {
    if (!fechaInicio && !fechaFin) return true;
    const fechaVenta = new Date(venta.fecha);

    if (fechaInicio) {
      const inicio = new Date(fechaInicio + "T00:00:00");
      if (fechaVenta < inicio) return false;
    }
    if (fechaFin) {
      const fin = new Date(fechaFin + "T23:59:59");
      if (fechaVenta > fin) return false;
    }
    return true;
  });

  const totalPaginas = Math.max(1, Math.ceil(ventasFiltradas.length / porPagina));
  const ventasMostradas = ventasFiltradas.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  const cambiarPagina = (nuevaPagina) => {
    if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
    setPagina(nuevaPagina);
  };

  const limpiarFiltros = () => {
    setFechaInicio("");
    setFechaFin("");
    setPagina(1);
  };

  return (
    <Layout header={{ title: "Listado de Ventas" }}>
      {/* filtros (automático al cambiar fecha) */}
      <div className="mb-4 flex gap-4 items-end">
        <div>
          <label className="block text-sm font-semibold mb-1">Desde</label>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="border p-1 rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Hasta</label>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="border p-1 rounded"
          />
        </div>

        {/* Botón limpiar (vuelve a mostrar todas las ventas) */}
        <div className="ml-2">
          <button
            onClick={limpiarFiltros}
            disabled={!fechaInicio && !fechaFin}
            className={`px-3 py-1 rounded ${
              !fechaInicio && !fechaFin
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-gray-600 text-white hover:bg-gray-700"
            }`}
          >
            Limpiar
          </button>
        </div>

        {/* Indicador de número de resultados (opcional pero útil) */}
        <div className="ml-auto text-sm text-gray-600">
          Mostrando {ventasFiltradas.length} venta{ventasFiltradas.length !== 1 ? "s" : ""}
        </div>
      </div>

      {ventas.length === 0 ? (
        <p>No hay ventas registradas.</p>
      ) : (
        <>
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 border">ID Venta</th>
                <th className="p-2 border">Fecha</th>
                <th className="p-2 border">Total</th>
                <th className="p-2 border">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventasMostradas.map((venta) => (
                <React.Fragment key={venta.id_venta}>
                  <tr>
                    <td className="p-2 border text-center">{venta.id_venta}</td>
                    <td className="p-2 border text-center">
                      {new Date(venta.fecha).toLocaleString()}
                    </td>
                    <td className="p-2 border text-center">S/ {venta.total}</td>
                    <td className="p-2 border text-center">
                      <button
                        onClick={() => toggleExpand(venta.id_venta)}
                        className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        {expandida[venta.id_venta] ? "Ocultar productos" : "Ver productos"}
                      </button>
                    </td>
                  </tr>

                  {expandida[venta.id_venta] && (
                    <tr>
                      <td colSpan="4" className="p-2 border bg-gray-50">
                        <table className="min-w-full border border-gray-200">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="p-1 border">Producto</th>
                              <th className="p-1 border">Cantidad</th>
                              <th className="p-1 border">Precio unitario</th>
                              <th className="p-1 border">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {venta.productos.map((p, idx) => (
                              <tr key={idx}>
                                <td className="p-1 border">{p.nombre}</td>
                                <td className="p-1 border text-center">{p.cantidad}</td>
                                <td className="p-1 border text-center">S/ {p.precio_unitario}</td>
                                <td className="p-1 border text-center">S/ {p.subtotal}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* Paginación */}
          <div className="flex justify-center mt-4 space-x-2">
            <button
              onClick={() => cambiarPagina(pagina - 1)}
              disabled={pagina === 1}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="px-3 py-1">
              Página {pagina} de {totalPaginas}
            </span>
            <button
              onClick={() => cambiarPagina(pagina + 1)}
              disabled={pagina === totalPaginas}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </Layout>
  );
};

export default Ventas;
