const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

// ========================
// Middlewares
// ========================
app.use(cors());
app.use(bodyParser.json());

// ========================
// Test endpoint
// ========================
app.get('/', (req, res) => {
    res.send('Backend de Tienda IA funcionando!');
});

// ========================
// Iniciar servidor
// ========================
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// ========================
// Categorías
// ========================
app.get('/categorias', (req, res) => {
    const query = 'SELECT * FROM categorias';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========================
// Productos
// ========================
app.get('/productos', (req, res) => {
    const query = `
        SELECT p.id_producto, p.nombre AS producto, p.precio_unitario, p.stock, c.nombre AS categoria
        FROM productos p
        JOIN categorias c ON p.id_categoria = c.id_categoria
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/productos/categoria/:id', (req, res) => {
    const idCategoria = req.params.id;
    const query = `
        SELECT p.id_producto, p.nombre AS producto, p.precio_unitario, p.stock
        FROM productos p
        WHERE p.id_categoria = ?
    `;
    db.query(query, [idCategoria], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========================
// Agregar stock a producto
// ========================
app.put('/productos/:id/agregar-stock', (req, res) => {
    const id_producto = req.params.id;
    const { cantidad } = req.body;

    if (!cantidad || cantidad <= 0) {
        return res.status(400).json({ error: 'Cantidad inválida para agregar stock' });
    }

    const query = 'UPDATE productos SET stock = stock + ? WHERE id_producto = ?';
    db.query(query, [cantidad, id_producto], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        const queryProducto = `
            SELECT id_producto, nombre AS producto, precio_unitario, stock 
            FROM productos 
            WHERE id_producto = ?
        `;
        db.query(queryProducto, [id_producto], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results[0]);
        });
    });
});

// ========================
// Función para registrar ventas
// ========================
function registrarVenta(productos, totalFrontend, res) {
    if (!productos || productos.length === 0) {
        return res.status(400).json({ error: 'Debe enviar al menos un producto.' });
    }

    const queryVenta = 'INSERT INTO ventas () VALUES ()';
    db.query(queryVenta, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        const idVenta = result.insertId;
        let totalCalculado = 0;
        const detalleErrores = [];

        const detallePromises = productos.map(p => {
            return new Promise((resolve) => {
                const queryPrecio = 'SELECT precio_unitario, stock FROM productos WHERE id_producto = ?';
                db.query(queryPrecio, [p.id_producto], (err, results) => {
                    if (err) { detalleErrores.push(`Error con producto ${p.id_producto}`); return resolve(); }
                    if (results.length === 0) { detalleErrores.push(`Producto ${p.id_producto} no encontrado`); return resolve(); }

                    const precio = results[0].precio_unitario;
                    const stockActual = results[0].stock;

                    if (p.cantidad > stockActual) { 
                        detalleErrores.push(`Stock insuficiente para ${p.id_producto}`); 
                        return resolve(); 
                    }

                    const subtotal = precio * p.cantidad;
                    totalCalculado += subtotal;

                    const queryDetalle = `
                        INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal)
                        VALUES (?, ?, ?, ?, ?)
                    `;
                    db.query(queryDetalle, [idVenta, p.id_producto, p.cantidad, precio, subtotal], (err) => {
                        if (err) detalleErrores.push(`Error al registrar detalle de ${p.id_producto}`);
                        else {
                            const queryStock = 'UPDATE productos SET stock = stock - ? WHERE id_producto = ?';
                            db.query(queryStock, [p.cantidad, p.id_producto], (err) => {
                                if (err) detalleErrores.push(`Error al actualizar stock de ${p.id_producto}`);
                                resolve();
                            });
                        }
                    });
                });
            });
        });

        Promise.all(detallePromises)
            .then(() => {
                const totalFinal = totalFrontend || totalCalculado;
                const queryTotal = 'UPDATE ventas SET total = ? WHERE id_venta = ?';
                db.query(queryTotal, [totalFinal, idVenta], (err) => {
                    if (err) detalleErrores.push('Error al actualizar total en ventas');
                    res.json({
                        message: 'Venta registrada con éxito',
                        id_venta: idVenta,
                        total: totalFinal,
                        detalleError: detalleErrores.length > 0 ? detalleErrores.join('; ') : null
                    });
                });
            });
    });
}

// ========================
// Rutas de ventas
// ========================
app.post('/ventas', (req, res) => {
    const { productos, total } = req.body;
    registrarVenta(productos, total, res);
});

app.post('/carrito/confirmar', (req, res) => {
    const { productos, total } = req.body;
    registrarVenta(productos, total, res);
});

// ========================
// Listado de ventas con detalle (agrupado por venta) - CORREGIDO
// ========================
app.get('/ventas/listado', (req, res) => {
    const query = `
        SELECT 
            v.id_venta,
            v.fecha,
            v.total,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'nombre', p.nombre,
                    'cantidad', dv.cantidad,
                    'precio_unitario', dv.precio_unitario,
                    'subtotal', dv.subtotal
                )
            ) AS productos
        FROM ventas v
        JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
        JOIN productos p ON dv.id_producto = p.id_producto
        GROUP BY v.id_venta
        ORDER BY v.fecha DESC;
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        const ventas = results.map(r => ({
            id_venta: r.id_venta,
            fecha: r.fecha,
            total: r.total,
            productos: typeof r.productos === "string" ? JSON.parse(r.productos) : r.productos // <- parseamos string a array
        }));

        res.json(ventas);
    });
});

// ========================
// Stock y recomendaciones
// ========================
app.get('/stock', (req, res) => {
    const query = 'SELECT id_producto, nombre AS producto, stock FROM productos';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/recomendaciones', (req, res) => {
    const queryBajoStock = `
        SELECT id_producto, nombre AS producto, stock 
        FROM productos 
        WHERE stock <= 5
    `;
    db.query(queryBajoStock, (err, bajoStock) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ productos_bajo_stock: bajoStock });
    });
});

// ========================
// Recomendaciones ML
// ========================
app.get('/recomendaciones-ml', (req, res) => {
    exec('py predecir_ventas.py', (error, stdout, stderr) => {
        if (error) return res.status(500).json({ error: error.message });
        try { 
            res.json(JSON.parse(stdout)); 
        } catch (e) { 
            res.status(500).json({ error: 'Error al parsear salida de Python', stdout }); 
        }
    });
});

// ========================
// Productos más vendidos últimos 7 días
// ========================
app.get('/productos/top-ventas', (req, res) => {
    const query = `
        SELECT p.nombre AS producto, SUM(dv.cantidad) AS total_vendido
        FROM detalle_ventas dv
        JOIN productos p ON dv.id_producto = p.id_producto
        JOIN ventas v ON dv.id_venta = v.id_venta
        WHERE v.fecha >= CURDATE() - INTERVAL 7 DAY
        GROUP BY dv.id_producto
        ORDER BY total_vendido DESC
        LIMIT 10
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========================
// Productos con mayor stock
// ========================
app.get('/productos/top-stock', (req, res) => {
    const query = `
        SELECT nombre AS producto, stock 
        FROM productos 
        ORDER BY stock DESC 
        LIMIT 10
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========================
// Productos con stock crítico (<10)
// ========================
app.get('/productos/stock-bajo', (req, res) => {
    const query = `
        SELECT nombre AS producto, stock 
        FROM productos 
        WHERE stock < 10 
        ORDER BY stock ASC
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ========================
// Reentrenar modelo ML
// ========================
app.post('/reentrenar-modelo', (req, res) => {
    exec('py reentrenar_modelo.py', (error, stdout, stderr) => {
        if (error) return res.status(500).json({ error: error.message, stderr });
        try { 
            const resultado = JSON.parse(stdout); 
            res.json(resultado); 
        } catch (e) { 
            res.status(500).json({ error: 'Error al parsear salida del script', stdout }); 
        }
    });
});

// ========================
// Crear nueva categoría
// ========================
app.post('/categorias', (req, res) => {
    const { nombre } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    const query = 'INSERT INTO categorias (nombre) VALUES (?)';
    db.query(query, [nombre], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Categoría creada', id_categoria: result.insertId, nombre });
    });
});

// ========================
// Editar categoría
// ========================
app.put('/categorias/:id', (req, res) => {
    const { id } = req.params;
    const { nombre } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    const query = 'UPDATE categorias SET nombre = ? WHERE id_categoria = ?';
    db.query(query, [nombre, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Categoría actualizada correctamente', id_categoria: id, nombre });
    });
});

// ========================
// Crear producto
// ========================
app.post('/productos', (req, res) => {
    const { nombre, precio_unitario, stock, id_categoria } = req.body;

    if (!nombre || !precio_unitario || stock === undefined || !id_categoria) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const query = `
        INSERT INTO productos (nombre, precio_unitario, stock, id_categoria)
        VALUES (?, ?, ?, ?)
    `;
    db.query(query, [nombre, precio_unitario, stock, id_categoria], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ 
            message: 'Producto creado', 
            id_producto: result.insertId, 
            nombre, precio_unitario, stock, id_categoria 
        });
    });
});

// ========================
// Editar producto
// ========================
app.put('/productos/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, precio_unitario, stock, id_categoria } = req.body;

    const query = `
        UPDATE productos
        SET nombre = ?, precio_unitario = ?, stock = ?, id_categoria = ?
        WHERE id_producto = ?
    `;
    db.query(query, [nombre, precio_unitario, stock, id_categoria, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ 
            message: 'Producto actualizado correctamente',
            id_producto: id, nombre, precio_unitario, stock, id_categoria 
        });
    });
});

// ========================
// Eliminar categoría
// ========================
app.delete('/categorias/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM categorias WHERE id_categoria = ?';
    db.query(query, [id], (err, result) => {
        if (err) {
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({ error: 'No se puede eliminar la categoría porque tiene productos asociados.' });
            }
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada.' });
        }
        res.json({ message: 'Categoría eliminada correctamente', id_categoria: id });
    });
});

// ========================
// Eliminar producto
// ========================
app.delete('/productos/:id', (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM productos WHERE id_producto = ?';
    db.query(query, [id], (err, result) => {
        if (err) {
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({ error: 'No se puede eliminar el producto porque está asociado a ventas.' });
            }
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Producto no encontrado.' });
        }
        res.json({ message: 'Producto eliminado correctamente', id_producto: id });
    });
});