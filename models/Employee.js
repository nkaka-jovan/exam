// models/Employee.js
// Sequelize model matching the 12 required attributes in the exam

const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Employee = sequelize.define(
  'Employee',
  {
    employeeCode: {
      type: DataTypes.STRING(20),
      primaryKey: true,
      allowNull: false
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    gender: {
      type: DataTypes.ENUM('Male', 'Female'),
      allowNull: false
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: 'Please enter a valid email address.'
        }
      }
    },
    phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    position: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    salary: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      validate: {
        min: {
          args: [0.01],
          msg: 'Salary must be a positive number.'
        }
      }
    },
    hiredDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false
    }
  },
  {
    tableName: 'employees',
    timestamps: false // Keeps only the 12 columns in the database table
  }
);

module.exports = Employee;
