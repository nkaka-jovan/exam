# RP Musanze College – Employee Management System (EMS)

Simple MVC web application built for the **Advanced Web Technology (ITLAW701)** practical exam using **Node.js, Express.js, Sequelize ORM, EJS, and MySQL**.

## Folder Structure (MVC)

```
employee-management-system/
├── config/
│   └── db.js                   # MySQL + Sequelize connection
├── models/
│   └── Employee.js             # Employee model (all 12 attributes & constraints)
├── controllers/
│   └── employeeController.js   # CRUD logic, search, validation & error handling
├── routes/
│   └── employeeRoutes.js       # Express routes
├── views/
│   └── index.ejs               # Registration form, search bar & employee table
├── public/
│   ├── css/style.css           # Simple, clean CSS styling
│   └── js/main.js              # Client validation + Save, Edit, Update, Delete, Clear
├── server.js                   # Main Express server entry point
├── package.json                # Project dependencies
├── employee_db.sql             # SQL export with table + 5 sample employees
└── README.md                   # This file
```

## Setup Instructions

### 1. Create the MySQL Database
1. Start **MySQL** in XAMPP (or your MySQL server).
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Import `employee_db.sql`.  
   This creates the database `employee_db`, the `employees` table, and inserts **5 sample employees** (`E001` – `E005`).

> Note: If your MySQL `root` user has a password, update `config/db.js` (or set the `DB_PASS` environment variable).

### 2. Install Node.js Packages
Make sure **Node.js** is installed, then open a terminal inside this folder and run:

```bash
npm install
```

### 3. Start the Application

```bash
npm start
```

Open your browser and go to:

```
http://localhost:4000
```

## API & Page Routes

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/` | Render the web interface (`?search=...` filters the table) |
| `GET` | `/employees` | Return all employees as JSON (`?search=...` filters results) |
| `GET` | `/employees/:employeeCode` | Return a single employee by Employee Code |
| `POST` | `/employees` | Validate and save a new employee |
| `PUT` | `/employees/:employeeCode` | Validate and update an existing employee |
| `DELETE` | `/employees/:employeeCode` | Delete an employee record |

## Employee Table Attributes (12)

| Attribute | Data Type | Constraint |
|---|---|---|
| `employeeCode` | `STRING(20)` | Primary key |
| `firstName` | `STRING(100)` | Required |
| `lastName` | `STRING(100)` | Required |
| `gender` | `ENUM('Male', 'Female')` | Required |
| `dateOfBirth` | `DATEONLY` | Required |
| `email` | `STRING(150)` | Required, unique |
| `phone` | `STRING(30)` | Required, unique |
| `department` | `STRING(100)` | Required |
| `position` | `STRING(100)` | Required |
| `salary` | `DECIMAL(12,2)` | Required, positive |
| `hiredDate` | `DATEONLY` | Required |
| `address` | `STRING(255)` | Required |

## How to Test / Demo in the Exam

1. **View**: Open `http://localhost:4000` to see the 5 sample employees (`E001` – `E005`).
2. **Create**: Fill out the form with a new code (e.g. `E006`) and click **Save**.
3. **Validation**: Try saving empty fields, an invalid email, a negative salary, a future Date of Birth, a Hired Date before Date of Birth, or a duplicate `employeeCode`/`email`/`phone`.
4. **Update**: Click **Edit** on a row, change the position or salary, and click **Update**.
5. **Clear**: Click **Clear** to reset the form and exit edit mode.
6. **Search**: Search by employee code (`E001`), name (`John Mugabo`), department (`IT`), or a missing word (`XYZ`) to see the no-results message.
7. **Delete**: Click **Delete** on a row and confirm the popup dialog.
8. **Verify MySQL**: Refresh the `employees` table in phpMyAdmin to confirm all changes persisted.
