import React, { useEffect, useState } from "react";
import { getCategorias } from "../services/api";
import { Link } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Layout from "../components/Layout";

const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [categoriaEdit, setCategoriaEdit] = useState(null);
  const [nombre, setNombre] = useState("");

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      const data = await getCategorias();
      setCategorias(data);
    } catch (err) {
      console.error("Error al cargar categorías:", err);
    } finally {
      setLoading(false);
    }
  };

  const abrirCrear = () => {
    setCategoriaEdit(null);
    setNombre("");
    setShowModal(true);
  };

  const abrirEditar = (categoria) => {
    setCategoriaEdit(categoria);
    setNombre(categoria.nombre);
    setShowModal(true);
  };

  const guardarCategoria = async () => {
    try {
      if (categoriaEdit) {
        await fetch(`http://localhost:3000/categorias/${categoriaEdit.id_categoria}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre }),
        });
      } else {
        await fetch("http://localhost:3000/categorias", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre }),
        });
      }
      await cargarCategorias();
      setShowModal(false);
    } catch (err) {
      console.error("Error guardando categoría:", err);
    }
  };

  const eliminarCategoria = async (id_categoria, nombre) => {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar la categoría "${nombre}"? Esta acción no se puede deshacer.`
    );
    if (!confirmar) return;

    try {
      await fetch(`http://localhost:3000/categorias/${id_categoria}`, {
        method: "DELETE",
      });
      await cargarCategorias();
    } catch (err) {
      console.error("Error eliminando categoría:", err);
    }
  };

  if (loading) return <p className="p-6 ml-64 text-center">Cargando categorías...</p>;

  return (
    <Layout header={{ title: "Categorías", subtitle: "Gestión de categorías de productos" }}>
      <div className="flex justify-end mb-4">
        <button
          onClick={abrirCrear}
          className="flex items-center bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
        >
          <Plus size={18} className="mr-1" /> Crear categoría
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {categorias.map((cat) => (
          <div key={cat.id_categoria} className="relative group">
            {/* Botón editar */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                abrirEditar(cat);
              }}
              className="absolute top-2 right-8 text-blue-600 hover:text-blue-800"
            >
              <Pencil size={18} />
            </button>

           

            <Link
              to={`/productos/${cat.id_categoria}`}
              className="block p-4 bg-white shadow rounded hover:bg-gray-100"
            >
              {cat.nombre}
            </Link>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white p-6 rounded shadow w-80">
            <h2 className="text-lg font-bold mb-4">
              {categoriaEdit ? "Editar categoría" : "Crear categoría"}
            </h2>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Nombre de la categoría"
              className="border p-2 w-full rounded mb-4"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button
                onClick={guardarCategoria}
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Categorias;
