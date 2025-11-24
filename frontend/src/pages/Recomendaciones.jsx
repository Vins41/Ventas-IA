// src/pages/Recomendaciones.jsx
import React, { useEffect, useState } from "react";
import RecomendacionCard from "../components/RecomendacionCard";
import Layout from "../components/Layout";
import { 
  getRecomendacionesML, 
  getTopVentas, 
  getTopStock, 
  getStockBajo,
  reentrenarModelo 
} from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer
} from "recharts";
import { RefreshCcw, AlertTriangle, TrendingUp } from "lucide-react";

const Recomendaciones = () => {
  const [productosReponer, setProductosReponer] = useState([]);
  const [predicciones, setPredicciones] = useState([]);
  const [ventasData, setVentasData] = useState([]);
  const [topStock, setTopStock] = useState([]);
  const [stockBajo, setStockBajo] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [loadingProductos, setLoadingProductos] = useState(true);
  const [loadingPredicciones, setLoadingPredicciones] = useState(true);
  const [loadingVentas, setLoadingVentas] = useState(true);
  const [loadingTopStock, setLoadingTopStock] = useState(true);
  const [loadingStockBajo, setLoadingStockBajo] = useState(true);

  // --- Fetch Datos ---
  const fetchData = async () => {
    try {
      const [
        mlData,
        topVentasData,
        topStockData,
        stockBajoData
      ] = await Promise.all([
        getRecomendacionesML(),
        getTopVentas(),
        getTopStock(),
        getStockBajo(),
      ]);

      // Productos a reponer
      setProductosReponer(mlData.productos_reponer || []);
      setPredicciones(
        (mlData.predicciones || []).map(pred => ({
          ...pred,
          cantidad: Number(pred.prediccion_prom)
        }))
      );

      // Ventas
      setVentasData((topVentasData || []).map(item => ({
        ...item,
        total_vendido: Number(item.total_vendido)
      })));

      setTopStock(topStockData || []);
      setStockBajo(stockBajoData || []);

    } catch (error) {
      console.error("Error fetching data:", error);
      setMessage("Error cargando datos. Intente nuevamente.");
    } finally {
      setLoadingProductos(false);
      setLoadingPredicciones(false);
      setLoadingVentas(false);
      setLoadingTopStock(false);
      setLoadingStockBajo(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReentrenar = async () => {
    setIsLoading(true);
    setMessage("");
    try {
      await reentrenarModelo();
      await fetchData();
      setMessage("Modelo reentrenado y predicciones actualizadas correctamente.");
    } catch (err) {
      console.error("Error al reentrenar el modelo:", err);
      setMessage("Error al reentrenar el modelo. Por favor, inténtelo de nuevo.");
    } finally {
      setIsLoading(false);
      setTimeout(() => setMessage(""), 5000);
    }
  };

  return (
    <Layout header={{ title: "Recomendaciones de Inventario", subtitle: "Visión integral de la gestión de stock y predicciones de ventas con IA" }}>
      {/* Botón Reentrenar */}
      <div className="mb-6 flex justify-end">
        <button
          className={`flex items-center px-6 py-3 text-white font-semibold rounded-full shadow-lg transform transition-transform duration-200 ${
            isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 hover:scale-105"
          }`}
          onClick={handleReentrenar}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <RefreshCcw className="w-5 h-5 mr-2 animate-spin" />
              Reentrenando...
            </>
          ) : (
            <>
              <RefreshCcw className="w-5 h-5 mr-2" />
              Reentrenar Modelo
            </>
          )}
        </button>
      </div>

      {message && (
        <div
          className={`p-4 mb-6 text-sm rounded-xl shadow-md ${
            message.startsWith("Error") ? "bg-red-200 text-red-800" : "bg-green-200 text-green-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* Productos a reponer y Predicciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Productos a reponer */}
        <div className="bg-white p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-red-800 flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2" /> Productos con Stock Crítico
          </h2>
          {loadingProductos ? (
            <p className="text-gray-500">Cargando productos...</p>
          ) : productosReponer.length === 0 ? (
            <p className="text-gray-500">No hay productos que necesiten reponerse.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productosReponer.map((prod, idx) => (
                <RecomendacionCard key={idx} producto={prod} tipo="reponer" />
              ))}
            </div>
          )}
        </div>

        {/* Predicciones ML */}
        <div className="bg-white p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-blue-800 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2" /> Predicciones de Ventas
          </h2>
          {loadingPredicciones ? (
            <p className="text-gray-500">Cargando predicciones...</p>
          ) : predicciones.length === 0 ? (
            <p className="text-gray-500">No hay predicciones disponibles.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {predicciones.map((pred, idx) => (
                <RecomendacionCard key={idx} producto={pred} tipo="prediccion" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Ventas */}
      <div className="bg-white p-6 rounded-2xl shadow-xl mb-8">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Top Productos Más Vendidos (últimos 7 días)</h2>
        {loadingVentas ? (
          <p className="text-gray-500">Cargando ventas...</p>
        ) : ventasData.length === 0 ? (
          <p className="text-gray-500">No hay datos de ventas en los últimos 7 días.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ventasData} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="producto" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_vendido" name="Unidades Vendidas" fill="#3B82F6" className="rounded-t-lg" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Stock */}
        <div className="bg-white p-6 rounded-2xl shadow-xl">
          <h3 className="text-lg font-semibold mb-2">Productos con mayor stock</h3>
          {loadingTopStock ? (
            <p className="text-gray-500 text-sm">Cargando...</p>
          ) : topStock.length === 0 ? (
            <p className="text-gray-500 text-sm">No hay datos de stock.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topStock.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-100 transition-colors duration-200">
                      <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.producto}</td>
                      <td className="py-4 px-4 whitespace-nowrap text-sm text-center text-gray-500">{item.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stock Bajo */}
        <div className="bg-white p-6 rounded-2xl shadow-xl">
          <h3 className="text-lg font-semibold mb-2 text-red-700">Productos con stock crítico (&lt; 10)</h3>
          {loadingStockBajo ? (
            <p className="text-gray-500 text-sm">Cargando...</p>
          ) : stockBajo.length === 0 ? (
            <p className="text-gray-500 text-sm">No hay productos con stock crítico.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-red-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stockBajo.map((item, idx) => (
                    <tr key={idx} className="hover:bg-red-50 transition-colors duration-200">
                      <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.producto}</td>
                      <td className="py-4 px-4 whitespace-nowrap text-sm text-center font-bold text-red-600">{item.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Recomendaciones;
