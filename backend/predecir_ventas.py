import mysql.connector
import pandas as pd
import joblib
import json
from datetime import datetime

# ===========================
# 1️⃣ Conexión a la base de datos
# ===========================
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='kurohane',
    database='tienda_ia'
)

# ===========================
# 2️⃣ Obtener datos de productos y ventas últimos 7 días
# ===========================
query = """
SELECT dv.id_producto, MONTH(v.fecha) AS mes, DAYOFWEEK(v.fecha)-1 AS dia_semana, p.stock, p.nombre
FROM detalle_ventas dv
JOIN ventas v ON dv.id_venta = v.id_venta
JOIN productos p ON dv.id_producto = p.id_producto
WHERE v.fecha >= CURDATE() - INTERVAL 7 DAY
"""
productos_df = pd.read_sql(query, conn)

# ===========================
# 3️⃣ Cargar modelo Random Forest
# ===========================
try:
    model = joblib.load('modelo_ventas.pkl')
except FileNotFoundError:
    print(json.dumps({"error": "Modelo no encontrado. Ejecuta /reentrenar-modelo primero."}))
    exit()

# ===========================
# 4️⃣ Predecir ventas futuras
# ===========================
productos_reponer = pd.DataFrame()
predicciones_json = []

if not productos_df.empty:
    X = productos_df[['id_producto', 'dia_semana', 'mes']]
    predicciones = model.predict(X)

    productos_df['prediccion'] = predicciones

    # 🔹 Agrupar por producto y calcular predicción promedio
    productos_group = productos_df.groupby(['id_producto', 'nombre', 'stock']).agg(
        prediccion_prom=('prediccion', 'mean')
    ).reset_index()

    # 🔹 Margen de seguridad para reponer
    margen_seguridad = 2  # reponer si stock < prediccion + 2

    # 🔹 Filtrar productos a reponer
    productos_reponer = productos_group[
        (productos_group['stock'] < (productos_group['prediccion_prom'] + margen_seguridad)) |
        (productos_group['stock'] < 10)  # stock crítico
    ]

    predicciones_json = productos_group.to_dict(orient='records')

# ===========================
# 5️⃣ Preparar salida JSON
# ===========================
resultado = {
    "productos_reponer": productos_reponer.to_dict(orient='records'),
    "predicciones": predicciones_json
}

print(json.dumps(resultado, indent=2, default=str))
