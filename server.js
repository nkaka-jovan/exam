// server.js
// Main entry point: configures Express, connects to MySQL, syncs Sequelize model, and starts the server

const path = require('path');
const express = require('express');
const sequelize = require('./config/db');
require('./models/Employee'); // Register the Employee model before syncing
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (CSS and JS) from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as the template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use employee routes
app.use('/', employeeRoutes);

// Handle unknown routes (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.'
  });
});

// Connect to MySQL, synchronise the model, then start listening
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL database (employee_db) successfully.');

    await sequelize.sync();
    console.log('Employee model synchronized with MySQL.');

    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.error('Make sure MySQL is running and database "employee_db" exists.');
    process.exit(1);
  }
}

startServer();
