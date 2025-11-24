import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import CategoriaCard from "../components/CategoriaCard";
import ProductoCard from "../components/ProductoCard";
import { getCategorias, getProductos } from "../services/api";

const Home = () => {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    getCategorias().then(setCategorias).catch(console.error);
    getProductos().then(setProductos).catch(console.error);
  }, []);

  return (
    <Layout header={{ title: "Dashboard", subtitle: "Resumen de categorías y productos" }}>
      <h2 className="text-xl font-bold mb-2">Categorías</h2>
      <div className="flex flex-wrap gap-4 mb-6">
        {categorias.map((cat) => (
          <CategoriaCard key={cat.id_categoria} categoria={cat} />
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">Productos destacados</h2>
      <div className="grid grid-cols-2 gap-4">
        {productos.slice(0, 6).map((prod) => (
          <ProductoCard key={prod.id_producto} producto={prod} />
        ))}
      </div>
    </Layout>
  );
};

export default Home;
