// public/js/main.js
// Handles form validation, Save (POST), Edit (GET), Update (PUT), Delete (DELETE), and Clear

const employeeForm = document.getElementById('employeeForm');
const messageBox = document.getElementById('messageBox');
const saveBtn = document.getElementById('saveBtn');
const updateBtn = document.getElementById('updateBtn');
const clearBtn = document.getElementById('clearBtn');
const tableBody = document.getElementById('employeeTableBody');
const searchInput = document.getElementById('searchInput');

// Form inputs
const employeeCodeInput = document.getElementById('employeeCode');
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const dateOfBirthInput = document.getElementById('dateOfBirth');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const departmentInput = document.getElementById('department');
const positionInput = document.getElementById('position');
const salaryInput = document.getElementById('salary');
const hiredDateInput = document.getElementById('hiredDate');
const addressInput = document.getElementById('address');

// Tracks which employee code is currently being edited (null = Save mode)
let editingCode = null;

// Show a success or error message at the top of the page
function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
  messageBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideMessage() {
  messageBox.textContent = '';
  messageBox.className = 'message hidden';
}

// Read all form values into a plain object
function getFormData() {
  const selectedGender = document.querySelector('input[name="gender"]:checked');
  return {
    employeeCode: employeeCodeInput.value.trim(),
    firstName: firstNameInput.value.trim(),
    lastName: lastNameInput.value.trim(),
    gender: selectedGender ? selectedGender.value : '',
    dateOfBirth: dateOfBirthInput.value,
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    department: departmentInput.value,
    position: positionInput.value.trim(),
    salary: salaryInput.value,
    hiredDate: hiredDateInput.value,
    address: addressInput.value.trim()
  };
}

// Simple client-side validation (server also validates these same rules)
function validateForm(data, isUpdate) {
  if (!isUpdate && !data.employeeCode) return 'Employee Code is required.';
  if (!data.firstName) return 'First Name is required.';
  if (!data.lastName) return 'Last Name is required.';
  if (!data.gender) return 'Please select a Gender.';
  if (!data.dateOfBirth) return 'Date of Birth is required.';
  if (!data.email) return 'Email is required.';
  if (!data.phone) return 'Phone is required.';
  if (!data.department) return 'Please select a Department.';
  if (!data.position) return 'Position is required.';
  if (!data.salary) return 'Salary is required.';
  if (!data.hiredDate) return 'Hired Date is required.';
  if (!data.address) return 'Address is required.';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email)) {
    return 'Please enter a valid email address.';
  }

  const salaryValue = Number(data.salary);
  if (Number.isNaN(salaryValue) || salaryValue <= 0) {
    return 'Salary must be a positive number.';
  }

  const today = new Date().toISOString().slice(0, 10);
  if (data.dateOfBirth > today) {
    return 'Date of Birth cannot be in the future.';
  }
  if (data.hiredDate < data.dateOfBirth) {
    return 'Hired Date cannot be earlier than Date of Birth.';
  }

  return null;
}

// Reset the form back to "Save" mode
function resetForm(clearMessage = true) {
  employeeForm.reset();
  editingCode = null;
  employeeCodeInput.readOnly = false;
  saveBtn.disabled = false;
  updateBtn.disabled = true;
  if (clearMessage) hideMessage();
}

// Refresh the HTML table rows using GET /employees
async function refreshTable() {
  const search = searchInput.value.trim();
  const url = search ? `/employees?search=${encodeURIComponent(search)}` : '/employees';

  const response = await fetch(url);
  const result = await response.json();
  if (!response.ok || !result.success) return;

  tableBody.innerHTML = '';

  if (result.data.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'empty-message';
    td.textContent = search
      ? `No employees found matching "${search}".`
      : 'No employees registered yet.';
    tr.appendChild(td);
    tableBody.appendChild(tr);
    return;
  }

  result.data.forEach((emp) => {
    const tr = document.createElement('tr');

    const codeTd = document.createElement('td');
    codeTd.textContent = emp.employeeCode;

    const nameTd = document.createElement('td');
    nameTd.textContent = `${emp.firstName} ${emp.lastName}`;

    const deptTd = document.createElement('td');
    deptTd.textContent = emp.department;

    const posTd = document.createElement('td');
    posTd.textContent = emp.position;

    const actionTd = document.createElement('td');
    actionTd.className = 'action-cell';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'action-link edit-btn';
    editBtn.dataset.code = emp.employeeCode;
    editBtn.textContent = 'Edit';

    const sep = document.createElement('span');
    sep.textContent = ' / ';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'action-link delete-btn';
    deleteBtn.dataset.code = emp.employeeCode;
    deleteBtn.textContent = 'Delete';

    actionTd.append(editBtn, sep, deleteBtn);
    tr.append(codeTd, nameTd, deptTd, posTd, actionTd);
    tableBody.appendChild(tr);
  });
}

// SAVE: Create a new employee (POST /employees)
employeeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (editingCode) {
    showMessage('You are editing an existing record. Click Update to save changes or Clear to cancel.', 'error');
    return;
  }

  const data = getFormData();
  const error = validateForm(data, false);
  if (error) {
    showMessage(error, 'error');
    return;
  }

  try {
    const response = await fetch('/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message || 'Could not save employee.', 'error');
      return;
    }

    resetForm(false);
    showMessage(result.message, 'success');
    await refreshTable();
  } catch (err) {
    showMessage('Network error: could not reach the server.', 'error');
  }
});

// UPDATE: Save changes to the currently edited employee (PUT /employees/:code)
updateBtn.addEventListener('click', async () => {
  if (!editingCode) {
    showMessage('Click Edit on an employee row first.', 'error');
    return;
  }

  const data = getFormData();
  const error = validateForm(data, true);
  if (error) {
    showMessage(error, 'error');
    return;
  }

  try {
    const response = await fetch(`/employees/${encodeURIComponent(editingCode)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (!response.ok) {
      showMessage(result.message || 'Could not update employee.', 'error');
      return;
    }

    resetForm(false);
    showMessage(result.message, 'success');
    await refreshTable();
  } catch (err) {
    showMessage('Network error: could not reach the server.', 'error');
  }
});

// CLEAR: Reset form and exit Edit mode
clearBtn.addEventListener('click', () => {
  resetForm(true);
});

// Handle clicks on Edit and Delete buttons inside the employee table
tableBody.addEventListener('click', async (event) => {
  const target = event.target;
  const code = target.dataset.code;
  if (!code) return;

  // EDIT: Load employee details into the form (GET /employees/:code)
  if (target.classList.contains('edit-btn')) {
    try {
      const response = await fetch(`/employees/${encodeURIComponent(code)}`);
      const result = await response.json();

      if (!response.ok) {
        showMessage(result.message || 'Could not load employee details.', 'error');
        return;
      }

      const emp = result.data;
      employeeCodeInput.value = emp.employeeCode;
      firstNameInput.value = emp.firstName;
      lastNameInput.value = emp.lastName;
      dateOfBirthInput.value = emp.dateOfBirth;
      emailInput.value = emp.email;
      phoneInput.value = emp.phone;
      departmentInput.value = emp.department;
      positionInput.value = emp.position;
      salaryInput.value = emp.salary;
      hiredDateInput.value = emp.hiredDate;
      addressInput.value = emp.address;

      const radio = document.querySelector(`input[name="gender"][value="${emp.gender}"]`);
      if (radio) radio.checked = true;

      editingCode = emp.employeeCode;
      employeeCodeInput.readOnly = true; // Primary key should not change during update
      saveBtn.disabled = true;
      updateBtn.disabled = false;

      showMessage(`Editing employee ${emp.employeeCode}. Update the fields and click Update.`, 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showMessage('Network error: could not load employee details.', 'error');
    }
  }

  // DELETE: Confirm and delete employee (DELETE /employees/:code)
  if (target.classList.contains('delete-btn')) {
    const confirmed = window.confirm(`Are you sure you want to delete employee ${code}?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`/employees/${encodeURIComponent(code)}`, {
        method: 'DELETE'
      });
      const result = await response.json();

      if (!response.ok) {
        showMessage(result.message || 'Could not delete employee.', 'error');
        return;
      }

      if (editingCode === code) {
        resetForm(false);
      }

      showMessage(result.message, 'success');
      await refreshTable();
    } catch (err) {
      showMessage('Network error: could not delete employee.', 'error');
    }
  }
});
