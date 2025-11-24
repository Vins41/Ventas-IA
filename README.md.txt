# 🛒 ventas-ia: Aplicativo de Ventas con Módulo de IA para Retail

> **Descripción corta para GitHub (268 caracteres):** Sistema de ventas con IA para *retail* (React | Node.js | MySQL). Usa modelo **Random Forest** (Python) para **predecir demanda** y generar **alertas de stock crítico**. El aplicativo demostró un aumento significativo en la **precisión del registro** (3.45 → 4.68) y la **fluidez operativa** en tiendas minoristas, cumpliendo KPIs técnicos clave.

---

## 🎯 Resumen del Proyecto

Este proyecto es la implementación de un sistema web **Full-Stack** diseñado para optimizar el proceso de ventas en tiendas minoristas del Centro de Lima. El objetivo principal es reducir los errores de registro y las interrupciones en el flujo de venta mediante la incorporación de un módulo de **Inteligencia Artificial** que resuelve problemas de inventario y planificación de la demanda.

El sistema fue evaluado bajo un diseño pre-experimental (pretest-posttest) demostrando mejoras significativas en la percepción de eficiencia del personal de ventas.

## 💡 Características Principales

El aplicativo va más allá de un sistema de punto de venta (POS) estándar al integrar las siguientes funcionalidades críticas:

* **Análisis Predictivo de Ventas (IA):**
    * Utiliza un modelo **Random Forest** (implementado en Python) para estimar la demanda futura de productos.
    * Genera un panel de recomendaciones que incluye las **predicciones de venta** y las **Alertas de Stock Crítico**.
* **Gestión Inteligente de Inventario:**
    * Avisa automáticamente qué productos están en **stock bajo** y requieren reposición ("aumentar stock").
    * Permite el registro detallado del inventario y categorías.
* **Automatización del Proceso de Venta:**
    * Registro de ventas con **descuento automático de stock** y alta **integridad transaccional**.
    * Módulos de Carrito de Compras, Listado de Ventas (filtrado por fecha) y Gestión de Clientes.

## 🛠️ Stack Tecnológico

El proyecto está construido bajo un enfoque **Full-Stack** con una separación de responsabilidades clara entre el frontend, la API y el módulo de IA.

| Componente | Carpeta | Tecnologías Clave |
| :--- | :--- | :--- |
| **Frontend (UI)** | `frontend/` | **React JS** (con Vite) y **TailwindCSS**. |
| **Backend (API)** | `backend/` | **Node.js** (Express) y el módulo de Python (`child_process`). |
| **Módulo IA** | `backend/` | **Python 3.11**, **Scikit-learn** (`random_forest_ml.py`). |
| **Base de Datos** | `bd/` | **MySQL 8.0** (Script de creación en `bd_tienda_ia.sql`). |

## ⚙️ Instalación y Configuración

Sigue estos pasos para clonar y ejecutar el proyecto localmente. Se asume que tienes **Node.js**, **npm**, **Python 3.11+** y **MySQL 8.0** instalados.

### Paso 1: Clonar e Inicializar la Base de Datos

1.  Clona este repositorio a tu máquina local.
    ```bash
    git clone [https://github.com/TuUsuario/ventas-ia.git](https://github.com/TuUsuario/ventas-ia.git)
    cd ventas-ia
    ```
2.  Instala MySQL (si no lo tienes) y crea la base de datos `bd_tienda_ia`.
3.  Ejecuta el script SQL que crea las tablas y la data inicial:
    ```bash
    # En tu consola de MySQL o usando un cliente como DBeaver o Workbench
    mysql -u root -p bd_tienda_ia < bd/bd_tienda_ia.sql
    ```

### Paso 2: Configurar y Ejecutar el Backend (API & IA)

1.  Navega a la carpeta del *backend*:
    ```bash
    cd backend
    ```
2.  Instala las dependencias de Node.js:
    ```bash
    npm install
    ```
3.  Instala las dependencias de Python (librerías de Machine Learning):
    ```bash
    pip install -r requirements.txt
    ```
4.  Crea un archivo llamado **`.env`** en la carpeta `backend/` para las credenciales de la BD. **No subir este archivo a GitHub.**

    ```env
    # Contenido del archivo backend/.env
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=TU_CONTRASEÑA_MYSQL
    DB_NAME=bd_tienda_ia
    PORT=3000
    ```
5.  Inicia el servidor API:
    ```bash
    node server.js
    # (Se recomienda usar nodemon si está disponible)
    ```

### Paso 3: Configurar y Ejecutar el Frontend (React)

1.  Abre una **nueva terminal** y navega a la carpeta `frontend/`:
    ```bash
    cd ../frontend
    ```
2.  Instala las dependencias de React:
    ```bash
    npm install
    ```
3.  Inicia la aplicación en el navegador:
    ```bash
    npm run dev
    ```

El aplicativo estará disponible en `http://localhost:5173/` (o el puerto que asigne Vite).

## 📈 Resultados y Validación

El impacto del aplicativo fue validado mediante un estudio de campo (diseño pretest-posttest), demostrando la efectividad de la solución:

| Dimensión del Proceso de Ventas | Media Pre-Test | Media Post-Test | Mejora |
| :--- | :--- | :--- | :--- |
| **Precisión del Registro** | 3.45 | **4.68** | Alto impacto |
| **Fluidez del Proceso** | 3.21 | **4.56** | Alto impacto |
| **Agilidad en la Atención** | 3.12 | **4.47** | Alto impacto |

### KPIs Técnicos (Requerimientos No Funcionales)

El sistema cumplió con indicadores de rendimiento críticos:

* **Latencia p95 (Checkout):** Reducción de 1.80s a **1.35s**.
* **Tasa de Error Crítico:** Reducción de 3.0% a **1.8%**.
* **Integridad Transaccional:** Mantenida al **99%**.

---