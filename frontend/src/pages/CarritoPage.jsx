import React from "react";
import Layout from "../components/Layout";
import Carrito from "../components/Carrito";

const CarritoPage = () => {
  return (
    <Layout header={{ title: "Carrito", subtitle: "Revisa los productos que deseas comprar" }}>
      <div className="p-2">
        <Carrito />
      </div>
    </Layout>
  );
};

export default CarritoPage;
