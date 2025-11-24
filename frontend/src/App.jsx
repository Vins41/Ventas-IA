import React from "react"; 
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; 
import Home from "./pages/Home"; 
import Categorias from "./pages/Categorias"; 
import Productos from "./pages/Productos"; 
import Recomendaciones from "./pages/Recomendaciones"; 
import CarritoPage from "./pages/CarritoPage"; 
import Ventas from "./pages/Ventas"; 
import { CarritoProvider } from "./context/CarritoContext"; 
import { PiSquare } from "lucide-react";

const App = () => { 
  return ( 
    <CarritoProvider> 
      <Router> 
        <Routes> 
          <Route path="/" element={<Productos />} /> 
          <Route path="/categorias" element={<Categorias />} /> 
          <Route path="/productos" element={<Productos />} /> 
          <Route path="/productos/:idCategoria" element={<Productos />} /> 
          <Route path="/recomendaciones" element={<Recomendaciones />} /> 
          <Route path="/carrito" element={<CarritoPage />} /> 
          <Route path="/ventas" element={<Ventas />} /> 
        </Routes> 
      </Router> 
    </CarritoProvider> 
  ); 
}; 

export default App;
