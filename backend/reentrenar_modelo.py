import mysql.connector
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import learning_curve
from sklearn.metrics import (
    mean_absolute_error, 
    mean_squared_error,
    r2_score
)
import joblib
import json
from datetime import datetime
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
import os

# ===========================
# 0️⃣ Crear carpeta de gráficos
# ===========================
carpeta_graficos = "graficos"
os.makedirs(carpeta_graficos, exist_ok=True)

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
# 2️⃣ Cargar datos históricos de ventas
# ===========================
query = """
SELECT dv.id_producto, dv.cantidad, v.fecha
FROM detalle_ventas dv
JOIN ventas v ON dv.id_venta = v.id_venta
"""
df = pd.read_sql(query, conn)

if df.empty:
    print(json.dumps({"error": "No hay datos de ventas para entrenar el modelo"}))
    exit()

# ===========================
# 3️⃣ Preprocesamiento
# ===========================
df['fecha'] = pd.to_datetime(df['fecha'])
df['dia_semana'] = df['fecha'].dt.weekday
df['mes'] = df['fecha'].dt.month

X = df[['id_producto', 'dia_semana', 'mes']]
y = df['cantidad']

# ===========================
# 4️⃣ Modelo base
# ===========================
model = RandomForestRegressor(n_estimators=100, random_state=42)

# ===========================
# 5️⃣ Curva de aprendizaje
# ===========================
train_sizes, train_scores, test_scores = learning_curve(
    model, X, y, cv=5, scoring='neg_mean_squared_error',
    train_sizes=np.linspace(0.1, 1.0, 10)
)

train_scores_mean = -train_scores.mean(axis=1)
test_scores_mean = -test_scores.mean(axis=1)

plt.figure(figsize=(10, 6))
plt.plot(train_sizes, train_scores_mean, marker='o', label='Training Error')
plt.plot(train_sizes, test_scores_mean, marker='s', label='Validation Error')
plt.title('Learning Curve - Random Forest')
plt.xlabel('Tamaño del entrenamiento')
plt.ylabel('Error (MSE)')
plt.legend()
plt.grid(True)
plt.tight_layout()
plt.savefig(f"{carpeta_graficos}/learning_curve.png")
plt.close()

# ===========================
# 6️⃣ Entrenar modelo final
# ===========================
model.fit(X, y)

# ===========================
# 7️⃣ Importancia de variables
# ===========================
importances = model.feature_importances_
feature_names = ['id_producto', 'dia_semana', 'mes']

plt.figure(figsize=(8, 5))
plt.bar(feature_names, importances)
plt.title('Importancia de Variables - Random Forest')
plt.xlabel('Características')
plt.ylabel('Importancia')
plt.tight_layout()
plt.savefig(f"{carpeta_graficos}/feature_importance.png")
plt.close()

# ===========================
# 8️⃣ Predicciones y métricas
# ===========================
predicciones = model.predict(X)

mae = mean_absolute_error(y, predicciones)
mse = mean_squared_error(y, predicciones)
rmse = np.sqrt(mse)
r2 = r2_score(y, predicciones)

# MAE gráfico
plt.figure(figsize=(8, 5))
plt.scatter(range(len(y)), abs(y - predicciones))
plt.title(f"Error Absoluto (MAE = {mae:.2f})")
plt.xlabel("Muestras")
plt.ylabel("Error Absoluto")
plt.tight_layout()
plt.savefig(f"{carpeta_graficos}/mae_curve.png")
plt.close()

# MSE gráfico
plt.figure(figsize=(8, 5))
plt.scatter(range(len(y)), (y - predicciones) ** 2)
plt.title(f"Error Cuadrático (MSE = {mse:.2f})")
plt.xlabel("Muestras")
plt.ylabel("Error Cuadrático")
plt.tight_layout()
plt.savefig(f"{carpeta_graficos}/mse_curve.png")
plt.close()

# ===========================
# 9️⃣ Gráfico Reales vs Predichos
# ===========================
plt.figure(figsize=(8, 6))
plt.scatter(y, predicciones, alpha=0.6)
plt.xlabel("Valores reales")
plt.ylabel("Predicciones")
plt.title("Predicciones vs Valores Reales")
plt.grid(True)
plt.tight_layout()
plt.savefig(f"{carpeta_graficos}/real_vs_pred.png")
plt.close()

# ===========================
# 🔟 Guardar modelo
# ===========================
joblib.dump(model, 'modelo_ventas.pkl')

# ===========================
# 1️⃣1️⃣ Resultado final
# ===========================
print(json.dumps({
    "message": "Modelo entrenado y todas las gráficas generadas exitosamente",
    "graficos": [
        "graficos/learning_curve.png",
        "graficos/feature_importance.png",
        "graficos/mae_curve.png",
        "graficos/mse_curve.png",
        "graficos/real_vs_pred.png"
    ],
    "MAE": mae,
    "MSE": mse,
    "RMSE": rmse,
    "R2": r2,
    "fecha": datetime.now().isoformat(),
    "registros": len(df)
}, indent=2))
