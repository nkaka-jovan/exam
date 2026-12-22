// routes/employeeRoutes.js
// Defines all page and CRUD API routes for employees

const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

// Web page route (supports ?search=keyword)
router.get('/', employeeController.renderHomePage);

// CRUD routes
router.get('/employees', employeeController.getAllEmployees);
router.get('/employees/:employeeCode', employeeController.getEmployeeByCode);
router.post('/employees', employeeController.createEmployee);
router.put('/employees/:employeeCode', employeeController.updateEmployee);
router.delete('/employees/:employeeCode', employeeController.deleteEmployee);

module.exports = router;
