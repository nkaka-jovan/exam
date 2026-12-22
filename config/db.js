// config/db.js
// Configures the Sequelize connection to MySQL (employee_db)

const { Sequelize } = require('sequelize');

// Change username/password below if your MySQL setup uses a password
const sequelize = new Sequelize(
  process.env.DB_NAME || 'employee_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: false // Keep the console output clean
  }
);

module.exports = sequelize;
