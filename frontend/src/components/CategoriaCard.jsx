import React from 'react';

const CategoriaCard = ({ categoria, onClick }) => {
  return (
    <div 
      onClick={() => onClick(categoria.id_categoria)}
      style={{
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '10px',
        textAlign: 'center',
        cursor: 'pointer'
      }}
    >
      <h3>{categoria.nombre}</h3>
    </div>
  );
};

export default CategoriaCard;
