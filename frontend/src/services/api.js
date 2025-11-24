// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000', // URL del backend
  headers: { 'Content-Type': 'application/json' },
});

// ========================
// Categorías
// ========================
export const getCategorias = async () => {
  const res = await api.get('/categorias');
  return res.data; // [{ id_categoria, nombre }]
};

// ========================
// Productos
// ========================
export const getProductos = async () => {
  const res = await api.get('/productos');
  return res.data; // [{ id_producto, producto, precio_unitario, stock, categoria }]
};

export const getProductosPorCategoria = async (idCategoria) => {
  const res = await api.get(`/productos/categoria/${idCategoria}`);
  return res.data;
};

// ========================
// Stock
// ========================
export const getStock = async () => {
  const res = await api.get('/stock');
  return res.data;
};

// ========================
// Recomendaciones básicas (stock bajo)
// ========================
export const getRecomendaciones = async () => {
  const res = await api.get('/recomendaciones');
  return res.data.productos_bajo_stock;
};

// ========================
// Recomendaciones con ML
// ========================
export const getRecomendacionesML = async () => {
  const res = await api.get('/recomendaciones-ml');
  return {
    productos_reponer: res.data.productos_reponer || [],
    predicciones: res.data.predicciones || []
  };
};

// ========================
// Ventas
// ========================
export const registrarVenta = async (productos, total = null) => {
  const res = await api.post('/ventas', { productos, total });
  return res.data;
};

// ========================
// Estadísticas
// ========================
export const getTopVentas = async () => {
  const res = await api.get('/productos/top-ventas');
  return res.data;
};

export const getTopStock = async () => {
  const res = await api.get('/productos/top-stock');
  return res.data;
};

export const getStockBajo = async () => {
  const res = await api.get('/productos/stock-bajo');
  return res.data;
};

// ========================
// Agregar stock manualmente
// ========================
export const agregarStockProducto = async (id_producto, cantidad) => {
  const res = await api.put(`/productos/${id_producto}/agregar-stock`, { cantidad });
  return res.data;
};

// ========================
// Reentrenar modelo ML
// ========================
export const reentrenarModelo = async () => {
  const res = await api.post('/reentrenar-modelo');
  return res.data;
};

// ========================
// Ventas (listado con detalle)
// ========================
export const getListadoVentas = async () => {
  const res = await api.get('/ventas/listado');
  return res.data; // Devuelve todas las ventas con sus productos
};

// ========================
// Categorías (crear, editar, eliminar)
// ========================
export const crearCategoria = async (nombre) => {
  const res = await api.post('/categorias', { nombre });
  return res.data; // { message, id_categoria, nombre }
};

export const editarCategoria = async (id_categoria, nombre) => {
  const res = await api.put(`/categorias/${id_categoria}`, { nombre });
  return res.data; // { message, id_categoria, nombre }
};

export const eliminarCategoria = async (id_categoria) => {
  const res = await api.delete(`/categorias/${id_categoria}`);
  return res.data; // { message, id_categoria }
};

// ========================
// Productos (crear, editar, eliminar)
// ========================
export const crearProducto = async ({ nombre, precio_unitario, stock, id_categoria }) => {
  const res = await api.post('/productos', { nombre, precio_unitario, stock, id_categoria });
  return res.data; // { message, id_producto, ... }
};

export const editarProducto = async (id_producto, { nombre, precio_unitario, stock, id_categoria }) => {
  const res = await api.put(`/productos/${id_producto}`, { nombre, precio_unitario, stock, id_categoria });
  return res.data; // { message, id_producto, ... }
};

export const eliminarProducto = async (id_producto) => {
  const res = await api.delete(`/productos/${id_producto}`);
  return res.data; // { message, id_producto }
};
