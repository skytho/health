const mysql = require('mysql2/promise');
require('dotenv').config();

let dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'health_platform'
};

if (process.env.MYSQL_ADDRESS) {
  const [host, port] = process.env.MYSQL_ADDRESS.split(':');
  dbConfig.host = host;
  if (port) {
    dbConfig.port = parseInt(port);
  }
}

if (process.env.MYSQL_USERNAME) {
  dbConfig.user = process.env.MYSQL_USERNAME;
}

if (process.env.MYSQL_PASSWORD) {
  dbConfig.password = process.env.MYSQL_PASSWORD;
}

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
