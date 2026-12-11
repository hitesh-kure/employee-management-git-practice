const initialEmployees = [
  { id: 101, name: "Aarav Patel", role: "Software Engineer", department: "Engineering", status: "Active" },
  { id: 102, name: "Maya Verma", role: "HR Specialist", department: "Human Resources", status: "Active" },
  { id: 103, name: "Rohan Mehta", role: "Product Designer", department: "Design", status: "On Leave" },
  { id: 104, name: "Neha Kapoor", role: "QA Analyst", department: "Engineering", status: "Active" },
];

const state = {
  employees: [...initialEmployees],
  isLoggedIn: false,
  searchQuery: "",
  sortBy: "id-asc",
};

const elements = {
  tableBody: document.getElementById("employee-table-body"),
  emptyState: document.getElementById("empty-state"),
  searchInput: document.getElementById("search-input"),
  sortSelect: document.getElementById("sort-select"),
  statTotal: document.getElementById("stat-total"),
  statDepartments: document.getElementById("stat-departments"),
  statActive: document.getElementById("stat-active"),
  statSession: document.getElementById("stat-session"),
  authStatus: document.getElementById("auth-status"),
  authToggleBtn: document.getElementById("auth-toggle-btn"),
  modal: document.getElementById("employee-modal"),
  modalTitle: document.getElementById("modal-title"),
  form: document.getElementById("employee-form"),
  empId: document.getElementById("emp-id"),
  empName: document.getElementById("emp-name"),
  empRole: document.getElementById("emp-role"),
  empDept: document.getElementById("emp-dept"),
  empEmail: document.getElementById("emp-email"),
  empPhone: document.getElementById("emp-phone"),
  empHireDate: document.getElementById("emp-hire-date"),
  empStatus: document.getElementById("emp-status"),
};

function renderStats() {
  const departments = new Set(state.employees.map((emp) => emp.department.trim()));
  const activeCount = state.employees.filter((emp) => emp.status === "Active").length;

  elements.statTotal.textContent = String(state.employees.length);
  elements.statDepartments.textContent = String(departments.size);
  elements.statActive.textContent = String(activeCount);
  elements.statSession.textContent = state.isLoggedIn ? "Logged In" : "Guest";
}

function renderAuth() {
  elements.authStatus.textContent = state.isLoggedIn ? "Logged In" : "Logged Out";
  elements.authStatus.classList.toggle("logged-in", state.isLoggedIn);
  elements.authToggleBtn.textContent = state.isLoggedIn ? "Employee Logout" : "Employee Login";
}

function getFilteredEmployees() {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = query
    ? state.employees.filter(
        (emp) =>
          emp.name.toLowerCase().includes(query) ||
          emp.role.toLowerCase().includes(query) ||
          emp.department.toLowerCase().includes(query) ||
          (emp.email || "").toLowerCase().includes(query) ||
          (emp.phone || "").toLowerCase().includes(query) ||
          (emp.hireDate || "").toLowerCase().includes(query)
      )
    : [...state.employees];

  const collator = new Intl.Collator(undefined, { sensitivity: "base" });

  return filtered.sort((a, b) => {
    switch (state.sortBy) {
      case "name-desc":
        return collator.compare(b.name, a.name);
      case "department-asc":
        return collator.compare(a.department, b.department);
      case "status-asc":
        return collator.compare(a.status, b.status);
      case "hire-date-asc":
      case "hire-date-desc": {
        if (!a.hireDate && !b.hireDate) return 0;
        if (!a.hireDate) return 1;
        if (!b.hireDate) return -1;
        const result = a.hireDate.localeCompare(b.hireDate);
        return state.sortBy === "hire-date-desc" ? -result : result;
      }
      case "name-asc":
      default:
        if (state.sortBy === "name-asc") return collator.compare(a.name, b.name);
        return a.id - b.id;
    }
  });
}

function createCell(text, className = "") {
  const td = document.createElement("td");
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function renderTable() {
  const filtered = getFilteredEmployees();
  elements.tableBody.innerHTML = "";
  elements.emptyState.classList.toggle("hidden", filtered.length > 0);

  filtered.forEach((emp) => {
    const tr = document.createElement("tr");

    tr.appendChild(createCell(`#${emp.id}`));
    tr.appendChild(createCell(emp.name));
    tr.appendChild(createCell(emp.role));
    tr.appendChild(createCell(emp.department));
    tr.appendChild(createCell(emp.email || "—"));
    tr.appendChild(createCell(emp.phone || "—"));
    tr.appendChild(createCell(emp.hireDate || "—"));

    const statusTd = document.createElement("td");
    const statusPill = document.createElement("span");
    statusPill.className = `status-pill ${emp.status === "Active" ? "status-active" : "status-leave"}`;
    statusPill.textContent = emp.status;
    statusTd.appendChild(statusPill);
    tr.appendChild(statusTd);

    const actionsTd = document.createElement("td");
    actionsTd.className = "text-right";
    const actionGroup = document.createElement("div");
    actionGroup.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-secondary btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openModal(emp));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger-ghost btn-sm";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteEmployee(emp.id));

    actionGroup.appendChild(editBtn);
    actionGroup.appendChild(deleteBtn);
    actionsTd.appendChild(actionGroup);
    tr.appendChild(actionsTd);

    elements.tableBody.appendChild(tr);
  });
}

function renderAll() {
  renderAuth();
  renderStats();
  renderTable();
}

function openModal(employee = null) {
  if (employee) {
    elements.modalTitle.textContent = "Update Employee";
    elements.empId.value = String(employee.id);
    elements.empName.value = employee.name;
    elements.empRole.value = employee.role;
    elements.empDept.value = employee.department;
    elements.empEmail.value = employee.email || "";
    elements.empPhone.value = employee.phone || "";
    elements.empHireDate.value = employee.hireDate || "";
    elements.empStatus.value = employee.status;
  } else {
    elements.modalTitle.textContent = "Add Employee";
    elements.form.reset();
    elements.empId.value = "";
  }

  elements.modal.classList.remove("hidden");
  elements.empName.focus();
}

function closeModal() {
  elements.modal.classList.add("hidden");
}

function deleteEmployee(id) {
  state.employees = state.employees.filter((emp) => emp.id !== id);
  renderAll();
}

function toggleAuth() {
  state.isLoggedIn = !state.isLoggedIn;
  renderAll();
}

function handleFormSubmit(event) {
  event.preventDefault();

  const payload = {
    name: elements.empName.value.trim(),
    role: elements.empRole.value.trim(),
    department: elements.empDept.value.trim(),
    email: elements.empEmail.value.trim(),
    phone: elements.empPhone.value.trim(),
    hireDate: elements.empHireDate.value,
    status: elements.empStatus.value,
  };

  if (!payload.name || !payload.role || !payload.department) return;

  const existingId = Number(elements.empId.value);
  if (existingId) {
    state.employees = state.employees.map((emp) =>
      emp.id === existingId ? { ...emp, ...payload } : emp
    );
  } else {
    const nextId = state.employees.reduce((max, emp) => Math.max(max, emp.id), 100) + 1;
    state.employees.push({ id: nextId, ...payload });
  }

  closeModal();
  renderAll();
}

function bindEvents() {
  elements.authToggleBtn.addEventListener("click", toggleAuth);
  document.getElementById("hero-add-btn").addEventListener("click", () => openModal());
  document.getElementById("toolbar-add-btn").addEventListener("click", () => openModal());

  document.querySelector('[data-action="toggle-auth"]').addEventListener("click", toggleAuth);
  document.querySelector('[data-action="open-add"]').addEventListener("click", () => openModal());

  elements.searchInput.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    renderTable();
  });

  elements.sortSelect.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    renderTable();
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !elements.modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  elements.form.addEventListener("submit", handleFormSubmit);
}

bindEvents();
renderAll();
