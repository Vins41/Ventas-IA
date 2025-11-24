// src/context/CarritoContext.jsx
import React, { createContext, useState } from "react";

export const CarritoContext = createContext();

export const CarritoProvider = ({ children }) => {
  const [carrito, setCarrito] = useState([]);

  // Agregar producto al carrito
  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find(p => p.id_producto === producto.id_producto);
      if (existe) {
        return prev.map(p =>
          p.id_producto === producto.id_producto
            ? { ...p, cantidad: p.cantidad + 1 }
            : p
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  // Reducir cantidad de un producto (si llega a 0, se elimina)
  const reducirCantidad = (id_producto) => {
    setCarrito(prev =>
      prev
        .map(p =>
          p.id_producto === id_producto
            ? { ...p, cantidad: p.cantidad - 1 }
            : p
        )
        .filter(p => p.cantidad > 0) // eliminar si cantidad es 0
    );
  };

  // Eliminar producto del carrito directamente
  const eliminarDelCarrito = (id_producto) => {
    setCarrito(prev => prev.filter(p => p.id_producto !== id_producto));
  };

  // Limpiar todo el carrito
  const limpiarCarrito = () => {
    setCarrito([]);
  };

  return (
    <CarritoContext.Provider 
      value={{ 
        carrito, 
        agregarAlCarrito, 
        reducirCantidad,
        eliminarDelCarrito, 
        limpiarCarrito 
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};
