#Prueba de Random Forest para predecir ventas

import mysql.connector
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
import joblib
from datetime import datetime

# 1️⃣ Conexión a MySQL
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='kurohane',
    database='tienda_ia'
)

# 2️⃣ Cargar datos de detalle_ventas
query = """
SELECT dv.id_producto, dv.cantidad, v.fecha
FROM detalle_ventas dv
JOIN ventas v ON dv.id_venta = v.id_venta
"""
df = pd.read_sql(query, conn)

# 3️⃣ Preprocesamiento de fechas
df['fecha'] = pd.to_datetime(df['fecha'])
df['dia_semana'] = df['fecha'].dt.weekday  # 0=Lunes ... 6=Domingo
df['mes'] = df['fecha'].dt.month

# 4️⃣ Crear features y target
X = df[['id_producto', 'dia_semana', 'mes']]
y = df['cantidad']

# 5️⃣ Dividir en entrenamiento y prueba
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 6️⃣ Entrenar Random Forest
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# 7️⃣ Guardar modelo
joblib.dump(model, 'modelo_ventas.pkl')

print("Modelo entrenado y guardado exitosamente!")
