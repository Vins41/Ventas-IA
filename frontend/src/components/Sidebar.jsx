// src/components/Sidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Box, ShoppingCart, BarChart2, Layers } from "lucide-react"; // Ejemplo de iconos

const Sidebar = () => {
  const location = useLocation();

  const links = [
    { path: "/categorias", label: "Categorías", icon: Layers },
    { path: "/productos", label: "Productos", icon: Box },
    { path: "/recomendaciones", label: "Recomendaciones", icon: BarChart2 },
    { path: "/carrito", label: "Carrito", icon: ShoppingCart },
    { path: "/ventas", label: "Ventas", icon: Home },
  ];

  return (
    <div className="w-64 h-screen bg-gray-900 text-gray-200 fixed left-0 top-0 flex flex-col shadow-lg">
      {/* Logo */}
      <div className="p-6 text-2xl font-bold border-b border-gray-700 flex items-center justify-center">
        <span className="text-indigo-400">Ventas IA</span>
      </div>

      {/* Links */}
      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const active = location.pathname === link.path;

          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center px-4 py-2 rounded-md transition-all duration-200 ${
                active
                  ? "bg-gray-700 text-white font-semibold shadow-inner"
                  : "hover:bg-gray-800 hover:shadow-lg"
              }`}
            >
              {Icon && <Icon className="w-5 h-5 mr-3 text-gray-400" />}
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700 text-sm text-gray-400 text-center">
        <span className="text-gray-500">© 2025 Ventas IA</span>
      </div>
    </div>
  );
};

export default Sidebar;
