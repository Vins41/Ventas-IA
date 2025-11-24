// src/components/ProductoCard.jsx
import React, { useContext, useState } from "react";
import { CarritoContext } from "../context/CarritoContext";
import { Trash2 } from "lucide-react";

const ProductoCard = ({ producto, actualizarProducto, onEliminar }) => {
  const { agregarAlCarrito } = useContext(CarritoContext);
  const [stockAgregar, setStockAgregar] = useState("");

  const handleAgregarStock = async () => {
    const cantidadNum = Number(stockAgregar);
    if (!cantidadNum || cantidadNum <= 0) {
      alert("Ingrese una cantidad válida");
      return;
    }

    try {
      const nuevoProducto = {
        ...producto,
        stock: producto.stock + cantidadNum,
      };
      actualizarProducto(nuevoProducto);
      setStockAgregar("");
      alert("Stock actualizado correctamente");
    } catch (error) {
      console.error(error);
      alert("Error al actualizar stock");
    }
  };

  return (
    <div className="border rounded-xl p-4 shadow bg-white flex flex-col items-center">
      <h3 className="font-bold text-lg mb-2">
        {producto.producto || producto.nombre}
      </h3>
      <p>Precio: S/. {producto.precio_unitario}</p>
      <p>Stock: {producto.stock}</p>

      {/* Input para agregar stock */}
      <div className="flex gap-2 mt-2">
        <input
          type="number"
          value={stockAgregar}
          onChange={(e) => setStockAgregar(e.target.value)}
          className="border rounded p-1 w-16"
          placeholder="+"
        />
        <button
          onClick={handleAgregarStock}
          className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
        >
          Agregar Stock
        </button>
      </div>

      {/* Botones de acciones */}
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => agregarAlCarrito(producto)}
          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
        >
          Añadir al carrito
        </button>

        
      </div>
    </div>
  );
};

export default ProductoCard;
