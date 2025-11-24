// src/pages/Carrito.jsx
import React, { useContext } from "react"; 
import axios from "axios";
import { CarritoContext } from "../context/CarritoContext";

const Carrito = () => {
  const { carrito, limpiarCarrito, eliminarDelCarrito, reducirCantidad, agregarAlCarrito } = useContext(CarritoContext);

  // Calcula el total dinámicamente
  const totalCarrito = carrito.reduce(
    (acc, item) => acc + item.precio_unitario * item.cantidad,
    0
  );

  const confirmarCompra = async () => {
    if (carrito.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/ventas", {
        productos: carrito.map(p => ({
          id_producto: p.id_producto,
          cantidad: p.cantidad,
        })),
      });

      // Mostrar mensaje según la respuesta del backend
      const mensaje = response.data.detalleError
        ? `Compra realizada con advertencias: ${response.data.detalleError}`
        : `Compra realizada con éxito. Total: S/ ${response.data.total || totalCarrito}`;

      alert(mensaje);

      limpiarCarrito();
    } catch (error) {
      console.error("Error al procesar la compra:", error);
      alert("Error grave al procesar la compra.");
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">🛒 Carrito de Compras</h2>

      {carrito.length === 0 ? (
        <p className="text-gray-500">Tu carrito está vacío</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {carrito.map(item => (
              <li key={item.id_producto} className="py-2 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span>{item.producto}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => reducirCantidad(item.id_producto)}
                      className="bg-gray-300 text-black px-1 rounded hover:bg-gray-400"
                    >
                      -
                    </button>
                    <span className="px-1">{item.cantidad}</span>
                    <button
                      onClick={() => agregarAlCarrito(item)}
                      className="bg-gray-300 text-black px-1 rounded hover:bg-gray-400"
                    >
                      +
                    </button>
                  </div>
                  <span className="ml-2 text-gray-600">S/ {item.precio_unitario * item.cantidad}</span>
                </div>

                <button
                  onClick={() => eliminarDelCarrito(item.id_producto)}
                  className="ml-4 bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>S/ {totalCarrito}</span>
          </div>

          <button
            onClick={confirmarCompra}
            className="mt-4 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Confirmar Compra
          </button>
        </>
      )}
    </div>
  );
};

export default Carrito;
