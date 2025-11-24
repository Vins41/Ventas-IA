import pandas as pd
import joblib
import json
from datetime import datetime, timedelta

# Cargar modelo
try:
    model = joblib.load('modelo_ventas.pkl')
except FileNotFoundError:
    print(json.dumps({"error": "Modelo no encontrado. Ejecuta random_forest_ml.py primero."}))
    exit()

# Datos simulados de productos
data = {
    'id_producto': [1, 2, 3, 4],
    'dia_semana': [0, 1, 2, 3],  # Lunes=0 ... Domingo=6
    'mes': [9, 9, 9, 9],
    'stock': [1, 10, 0, 5]  # stock actual
}

productos_df = pd.DataFrame(data)

# Features que espera el modelo
X = productos_df[['id_producto', 'dia_semana', 'mes']]
predicciones = model.predict(X)
productos_df['prediccion'] = predicciones

# Filtrar productos a reponer
productos_reponer = productos_df[productos_df['stock'] < productos_df['prediccion']]

# Mostrar resultado
resultado = productos_reponer.to_dict(orient='records')
print(json.dumps({"productos_reponer": resultado}, indent=2))
