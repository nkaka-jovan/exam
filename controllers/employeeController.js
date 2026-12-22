// controllers/employeeController.js
// Handles rendering the page, CRUD operations, search, and validation

const { Op, fn, col, where } = require('sequelize');
const Employee = require('../models/Employee');

// List of college departments for the dropdown menu
const DEPARTMENTS = [
  'IT',
  'ICT',
  'Civil Engineering',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Hospitality',
  'Finance',
  'Administration',
  'Human Resource',
  'Procurement'
];

// Simple helper to check if a date string (YYYY-MM-DD) is a real valid date
function isValidDate(dateString) {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }
  const date = new Date(dateString + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) {
    return false;
  }
  return date.toISOString().slice(0, 10) === dateString;
}

// Simple server-side validation for creating or updating an employee
function validateEmployeeInput(data, isUpdate = false) {
  const requiredFields = [
    { key: 'employeeCode', label: 'Employee Code' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'dateOfBirth', label: 'Date of Birth' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'department', label: 'Department' },
    { key: 'position', label: 'Position' },
    { key: 'salary', label: 'Salary' },
    { key: 'hiredDate', label: 'Hired Date' },
    { key: 'address', label: 'Address' }
  ];

  // Check mandatory fields (skip employeeCode check on update because it comes from URL)
  for (const field of requiredFields) {
    if (isUpdate && field.key === 'employeeCode') continue;
    const value = data[field.key];
    if (value === undefined || value === null || String(value).trim() === '') {
      return `${field.label} is required.`;
    }
  }

  // Gender must be Male or Female
  if (data.gender !== 'Male' && data.gender !== 'Female') {
    return 'Gender must be Male or Female.';
  }

  // Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(data.email).trim())) {
    return 'Please enter a valid email address.';
  }

  // Positive salary check
  const salaryValue = Number(data.salary);
  if (Number.isNaN(salaryValue) || salaryValue <= 0) {
    return 'Salary must be a positive number.';
  }

  // Date checks
  if (!isValidDate(data.dateOfBirth)) {
    return 'Please enter a valid Date of Birth.';
  }
  if (!isValidDate(data.hiredDate)) {
    return 'Please enter a valid Hired Date.';
  }

  const today = new Date().toISOString().slice(0, 10);
  if (data.dateOfBirth > today) {
    return 'Date of Birth cannot be in the future.';
  }
  if (data.hiredDate < data.dateOfBirth) {
    return 'Hired Date cannot be earlier than Date of Birth.';
  }

  return null; // No errors
}

// Helper to build a Sequelize search filter (by code, name, or department)
function buildSearchWhere(search) {
  if (!search) return {};

  const pattern = `%${search}%`;
  return {
    [Op.or]: [
      { employeeCode: { [Op.like]: pattern } },
      { firstName: { [Op.like]: pattern } },
      { lastName: { [Op.like]: pattern } },
      { department: { [Op.like]: pattern } },
      where(fn('CONCAT', col('firstName'), ' ', col('lastName')), {
        [Op.like]: pattern
      })
    ]
  };
}

// Helper to turn Sequelize errors into readable messages
function handleDatabaseError(res, error) {
  console.error('Database Error:', error);

  if (error.name === 'SequelizeUniqueConstraintError') {
    const field = error.errors[0]?.path || 'field';
    const labels = {
      employeeCode: 'Employee Code',
      PRIMARY: 'Employee Code',
      email: 'Email address',
      phone: 'Phone number'
    };
    const label = labels[field] || field;
    return res.status(409).json({
      success: false,
      message: `${label} already exists. Please use a different value.`
    });
  }

  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: error.errors[0]?.message || 'Invalid input data.'
    });
  }

  return res.status(500).json({
    success: false,
    message: 'A database error occurred. Please check the server and try again.'
  });
}

// GET / - Render the main web page with employees (supports ?search=...)
exports.renderHomePage = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const employees = await Employee.findAll({
      where: buildSearchWhere(search),
      order: [['employeeCode', 'ASC']]
    });

    res.render('index', {
      employees,
      search,
      departments: DEPARTMENTS,
      errorMessage: null
    });
  } catch (error) {
    console.error('Error loading home page:', error);
    res.status(500).render('index', {
      employees: [],
      search: '',
      departments: DEPARTMENTS,
      errorMessage: 'Failed to load employees from the database.'
    });
  }
};

// GET /employees - Get all employees as JSON (supports ?search=...)
exports.getAllEmployees = async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const employees = await Employee.findAll({
      where: buildSearchWhere(search),
      order: [['employeeCode', 'ASC']]
    });

    return res.status(200).json({
      success: true,
      count: employees.length,
      message:
        employees.length === 0 && search
          ? `No employees found matching "${search}".`
          : 'Employees retrieved successfully.',
      data: employees
    });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
};

// GET /employees/:employeeCode - Get a single employee by Employee Code
exports.getEmployeeByCode = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.employeeCode);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: `Employee with code "${req.params.employeeCode}" was not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
};

// POST /employees - Create and save a new employee
exports.createEmployee = async (req, res) => {
  try {
    const validationError = validateEmployeeInput(req.body, false);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const newEmployee = await Employee.create({
      employeeCode: req.body.employeeCode.trim(),
      firstName: req.body.firstName.trim(),
      lastName: req.body.lastName.trim(),
      gender: req.body.gender,
      dateOfBirth: req.body.dateOfBirth,
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      department: req.body.department.trim(),
      position: req.body.position.trim(),
      salary: Number(req.body.salary),
      hiredDate: req.body.hiredDate,
      address: req.body.address.trim()
    });

    return res.status(201).json({
      success: true,
      message: `Employee ${newEmployee.employeeCode} saved successfully.`,
      data: newEmployee
    });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
};

// PUT /employees/:employeeCode - Update an existing employee
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.employeeCode);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: `Employee with code "${req.params.employeeCode}" was not found.`
      });
    }

    const validationError = validateEmployeeInput(req.body, true);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    await employee.update({
      firstName: req.body.firstName.trim(),
      lastName: req.body.lastName.trim(),
      gender: req.body.gender,
      dateOfBirth: req.body.dateOfBirth,
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      department: req.body.department.trim(),
      position: req.body.position.trim(),
      salary: Number(req.body.salary),
      hiredDate: req.body.hiredDate,
      address: req.body.address.trim()
    });

    return res.status(200).json({
      success: true,
      message: `Employee ${employee.employeeCode} updated successfully.`,
      data: employee
    });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
};

// DELETE /employees/:employeeCode - Delete an employee record
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByPk(req.params.employeeCode);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: `Employee with code "${req.params.employeeCode}" was not found.`
      });
    }

    await employee.destroy();

    return res.status(200).json({
      success: true,
      message: `Employee ${req.params.employeeCode} deleted successfully.`
    });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
};
