import React from 'react';

const RecomendacionCard = ({ producto, tipo }) => {
  // Colores y estilos según tipo de card
  const estilos = {
    reponer: {
      border: '2px solid #E53935',       // rojo fuerte
      backgroundColor: '#FFEBEE',       // fondo rojo suave
      label: 'Stock Crítico',
      mensaje: 'Este producto tiene stock crítico y debe reponerse.',
      colorMensaje: '#B71C1C',
    },
    prediccion: {
      border: '2px solid #43A047',       // verde
      backgroundColor: '#E8F5E9',       // fondo verde suave
      label: 'Predicción de Ventas',
      colorMensaje: '#1B5E20',
    },
  };

  const estiloActual = estilos[tipo] || estilos.prediccion;

  return (
    <div style={{
      border: estiloActual.border,
      borderRadius: '12px',
      padding: '16px',
      textAlign: 'center',
      backgroundColor: estiloActual.backgroundColor,
      minWidth: '220px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s',
    }}
    className="hover:scale-105">
      <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px' }}>
        {producto.producto || producto.nombre}
      </h4>

      {producto.stock !== undefined && (
        <p style={{ fontSize: '0.95rem', fontWeight: '500', marginBottom: '6px' }}>
          Stock actual: {producto.stock}
        </p>
      )}

      {tipo === 'prediccion' && producto.prediccion_prom !== undefined && (
        <p style={{ fontSize: '0.85rem', color: estiloActual.colorMensaje, fontWeight: '500' }}>
          Se estima vender {Math.round(producto.prediccion_prom)} unidades
        </p>
      )}

      {tipo === 'reponer' && (
        <p style={{ fontSize: '0.85rem', color: estiloActual.colorMensaje, fontWeight: '500' }}>
          {estiloActual.mensaje}
        </p>
      )}
    </div>
  );
};

export default RecomendacionCard;
