// src/pages/Productos.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProductoCard from "../components/ProductoCard";
import { 
  getProductos, 
  getProductosPorCategoria, 
  getCategorias, 
  eliminarProducto 
} from "../services/api";
import axios from "axios";
import { Pencil, Search } from "lucide-react";
import Layout from "../components/Layout";

const Productos = () => {
  const { idCategoria } = useParams();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    precio_unitario: "",
    stock: "",
    id_categoria: "",
  });

  const [search, setSearch] = useState(""); // 🔍 Estado para la búsqueda

  // --- Función para cargar productos ---
  const fetchProductosData = async () => {
    setLoading(true);
    try {
      let data;
      if (idCategoria) data = await getProductosPorCategoria(idCategoria);
      else data = await getProductos();
      setProductos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductosData();
  }, [idCategoria]);

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const data = await getCategorias();
        setCategorias(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategorias();
  }, []);

  const actualizarProducto = (productoActualizado) => {
    setProductos((prev) =>
      prev.map((p) => 
        p.id_producto === productoActualizado.id_producto ? productoActualizado : p
      )
    );
  };

  const handleEliminar = async (id_producto) => {
    if (!window.confirm("¿Seguro que deseas eliminar este producto?")) return;
    try {
      await eliminarProducto(id_producto);
      setProductos((prev) => prev.filter((p) => p.id_producto !== id_producto));
      alert("Producto eliminado correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al eliminar producto");
    }
  };

  const abrirCrear = () => {
    setFormData({ nombre: "", precio_unitario: "", stock: "", id_categoria: "" });
    setEditando(false);
    setShowModal(true);
  };

  const abrirEditar = (producto) => {
    setFormData({
      id_producto: producto.id_producto,
      nombre: producto.producto,
      precio_unitario: producto.precio_unitario,
      stock: producto.stock,
      id_categoria: producto.id_categoria,
    });
    setEditando(true);
    setShowModal(true);
  };

  const handleChange = (e) => 
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editando) {
        await axios.put(
          `http://localhost:3000/productos/${formData.id_producto}`, 
          formData
        );
      } else {
        await axios.post("http://localhost:3000/productos", formData);
      }
      // Refrescar productos desde API
      fetchProductosData();
      setShowModal(false);
      setFormData({ nombre: "", precio_unitario: "", stock: "", id_categoria: "" });
    } catch (err) {
      console.error(err);
      alert("Error al guardar producto.");
    }
  };

  // --- Filtrar productos según búsqueda ---
  const productosFiltrados = productos.filter((p) =>
    p.producto.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p className="text-center p-6 ml-64">Cargando productos...</p>;

  return (
    <Layout header={{ title: "Productos", subtitle: "Gestión de productos" }}>
      {/* 🔍 Buscador */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center border rounded px-2 w-80">
          <Search size={18} className="text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 p-2 outline-none"
          />
        </div>

        <button
          onClick={abrirCrear}
          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          + Crear Producto
        </button>
      </div>

      {/* Lista de productos */}
      <div className="grid grid-cols-2 gap-4">
        {productosFiltrados.map((prod) => (
          <div key={prod.id_producto} className="relative">
            <ProductoCard 
              producto={prod} 
              actualizarProducto={actualizarProducto} 
              onEliminar={handleEliminar} 
            />
            <button
              onClick={() => abrirEditar(prod)}
              className="absolute top-2 right-2 bg-yellow-500 p-1 rounded text-white hover:bg-yellow-600"
            >
              <Pencil size={16} />
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded shadow w-96">
            <h2 className="text-lg font-bold mb-4">
              {editando ? "Editar Producto" : "Crear Producto"}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="text"
                name="nombre"
                placeholder="Nombre"
                value={formData.nombre}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="number"
                name="precio_unitario"
                placeholder="Precio"
                value={formData.precio_unitario}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <input
                type="number"
                name="stock"
                placeholder="Stock"
                value={formData.stock}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              />
              <select
                name="id_categoria"
                value={formData.id_categoria}
                onChange={handleChange}
                className="border p-2 rounded"
                required
              >
                <option value="">Seleccione categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1 rounded border"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  {editando ? "Actualizar" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Productos;
