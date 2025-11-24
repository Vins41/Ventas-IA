const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'kurohane', // tu contraseña de MySQL
    database: 'tienda_ia'
});

module.exports = db;
