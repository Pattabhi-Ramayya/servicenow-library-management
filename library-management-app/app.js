const STORAGE_KEY = "servicenow-library-demo-v1";

const seedData = {
  roles: [
    { id: "student", label: "Student", technicalName: "x_library.student" },
    { id: "librarian", label: "Librarian", technicalName: "x_library.librarian" }
  ],
  users: [
    { id: "u1", name: "Asha Student", username: "student.user", role: "student" },
    { id: "u2", name: "Ravi Student", username: "ravi.student", role: "student" },
    { id: "u3", name: "Meera Librarian", username: "librarian.user", role: "librarian" }
  ],
  books: [
    { id: "b1", bookId: "BK-1001", title: "Introduction to ServiceNow", author: "Daniel Carter", category: "Technology", availability: "Available", totalCopies: 3, borrowedCount: 4 },
    { id: "b2", bookId: "BK-1002", title: "Database Systems", author: "Elena Brooks", category: "Technology", availability: "Available", totalCopies: 2, borrowedCount: 2 },
    { id: "b3", bookId: "BK-1003", title: "Modern Management", author: "Priya Nair", category: "Management", availability: "Borrowed", totalCopies: 1, borrowedCount: 5 },
    { id: "b4", bookId: "BK-1004", title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", availability: "Available", totalCopies: 2, borrowedCount: 3 },
    { id: "b5", bookId: "BK-1005", title: "The Archive Room", author: "Nora Vale", category: "Fiction", availability: "Unavailable", totalCopies: 1, borrowedCount: 1 }
  ],
  requests: [
    { id: "REQ-001", requestedBook: "b3", requestedBy: "u1", status: "Approved", requestDate: "2026-07-01", returnDate: "" },
    { id: "REQ-002", requestedBook: "b1", requestedBy: "u2", status: "Returned", requestDate: "2026-06-27", returnDate: "2026-07-05" },
    { id: "REQ-003", requestedBook: "b4", requestedBy: "u1", status: "Submitted", requestDate: "2026-07-07", returnDate: "" }
  ]
};

let state = loadState();
let currentUserId = state.users[0].id;
let currentView = "catalog";

const elements = {
  personaSelect: document.querySelector("#personaSelect"),
  roleBadge: document.querySelector("#roleBadge"),
  navItems: document.querySelectorAll(".nav-item"),
  viewTitle: document.querySelector("#viewTitle"),
  alertRegion: document.querySelector("#alertRegion"),
  bookSearch: document.querySelector("#bookSearch"),
  catalogGrid: document.querySelector("#catalogGrid"),
  addBookBtn: document.querySelector("#addBookBtn"),
  requestFilter: document.querySelector("#requestFilter"),
  requestRows: document.querySelector("#requestRows"),
  borrowedReport: document.querySelector("#borrowedReport"),
  activeReport: document.querySelector("#activeReport"),
  roleList: document.querySelector("#roleList"),
  userList: document.querySelector("#userList"),
  aclList: document.querySelector("#aclList"),
  resetDemoBtn: document.querySelector("#resetDemoBtn"),
  bookDialog: document.querySelector("#bookDialog"),
  bookForm: document.querySelector("#bookForm"),
  bookDialogTitle: document.querySelector("#bookDialogTitle"),
  bookIdInput: document.querySelector("#bookIdInput"),
  bookCodeInput: document.querySelector("#bookCodeInput"),
  titleInput: document.querySelector("#titleInput"),
  authorInput: document.querySelector("#authorInput"),
  categoryInput: document.querySelector("#categoryInput"),
  availabilityInput: document.querySelector("#availabilityInput"),
  copiesInput: document.querySelector("#copiesInput")
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(seedData);
  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(seedData);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currentUser() {
  return state.users.find((user) => user.id === currentUserId);
}

function hasRole(roleId) {
  return currentUser().role === roleId;
}

function canReadBook(book) {
  return hasRole("librarian") || book.availability === "Available";
}

function canManageBooks() {
  return hasRole("librarian");
}

function canReadRequest(request) {
  return hasRole("librarian") || request.requestedBy === currentUserId;
}

function canCreateRequest() {
  return hasRole("student") || hasRole("librarian");
}

function showAlert(message) {
  elements.alertRegion.innerHTML = `<div class="alert">${message}</div>`;
  window.setTimeout(() => {
    elements.alertRegion.innerHTML = "";
  }, 3200);
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function nextRequestId() {
  const next = state.requests.length + 1;
  return `REQ-${String(next).padStart(3, "0")}`;
}

function render() {
  renderPersona();
  renderAccessVisibility();
  renderCatalog();
  renderRequests();
  renderReports();
  renderAdmin();
}

function renderPersona() {
  elements.personaSelect.innerHTML = state.users
    .map((user) => `<option value="${user.id}">${user.name} (${user.username})</option>`)
    .join("");
  elements.personaSelect.value = currentUserId;
  const role = state.roles.find((item) => item.id === currentUser().role);
  elements.roleBadge.textContent = `${role.label} - ${role.technicalName}`;
}

function renderAccessVisibility() {
  document.querySelectorAll(".librarian-only").forEach((node) => {
    node.classList.toggle("hidden", !hasRole("librarian"));
  });
}

function renderCatalog() {
  const query = elements.bookSearch.value.trim().toLowerCase();
  const books = state.books.filter((book) => {
    const matchesSearch = [book.title, book.author, book.category, book.bookId]
      .join(" ")
      .toLowerCase()
      .includes(query);
    return matchesSearch && canReadBook(book);
  });

  if (!books.length) {
    elements.catalogGrid.innerHTML = `<div class="empty-state">No book records match the current access and filters.</div>`;
    return;
  }

  elements.catalogGrid.innerHTML = books.map((book) => {
    const statusClass = book.availability.toLowerCase();
    const borrowDisabled = book.availability !== "Available" || !canCreateRequest();
    const librarianActions = canManageBooks()
      ? `<button class="ghost-button" type="button" data-action="edit-book" data-book-id="${book.id}">Edit</button>`
      : "";
    const requestButton = hasRole("student")
      ? `<button class="primary-button" type="button" data-action="request-book" data-book-id="${book.id}" ${borrowDisabled ? "disabled" : ""}>Request</button>`
      : "";

    return `
      <article class="book-card">
        <div class="book-visual" style="background:${coverGradient(book.category)}"><span>${book.bookId}</span></div>
        <div>
          <h3>${book.title}</h3>
          <div class="book-meta">
            <span>${book.author}</span>
            <span>${book.category}</span>
            <span>${book.totalCopies} total copies</span>
          </div>
        </div>
        <div class="pill-row">
          <span class="pill ${statusClass}">${book.availability}</span>
          <span class="pill approved">${book.borrowedCount} borrowed</span>
        </div>
        <div class="card-actions">${requestButton}${librarianActions}</div>
      </article>
    `;
  }).join("");
}

function coverGradient(category) {
  const gradients = {
    Fiction: "linear-gradient(135deg, #7f3f58, #365f9f)",
    Science: "linear-gradient(135deg, #166c5c, #2b8b9b)",
    Technology: "linear-gradient(135deg, #263f7d, #166c5c)",
    History: "linear-gradient(135deg, #8f5426, #365f9f)",
    Management: "linear-gradient(135deg, #365f9f, #b87912)"
  };
  return gradients[category] || gradients.Technology;
}

function renderRequests() {
  const selectedStatus = elements.requestFilter.value;
  const requests = state.requests.filter((request) => {
    return canReadRequest(request) && (selectedStatus === "all" || request.status === selectedStatus);
  });

  if (!requests.length) {
    elements.requestRows.innerHTML = `<tr><td colspan="7">No request records match the current access and filters.</td></tr>`;
    return;
  }

  elements.requestRows.innerHTML = requests.map((request) => {
    const book = state.books.find((item) => item.id === request.requestedBook);
    const user = state.users.find((item) => item.id === request.requestedBy);
    const statusClass = request.status.toLowerCase();
    const actions = requestActions(request);

    return `
      <tr>
        <td>${request.id}</td>
        <td>${book ? book.title : "Unknown book"}</td>
        <td>${user ? user.name : "Unknown user"}</td>
        <td><span class="pill ${statusClass}">${request.status}</span></td>
        <td>${formatDate(request.requestDate)}</td>
        <td>${formatDate(request.returnDate)}</td>
        <td><div class="request-actions">${actions}</div></td>
      </tr>
    `;
  }).join("");
}

function requestActions(request) {
  if (hasRole("librarian") && request.status === "Submitted") {
    return `
      <button class="success-button" type="button" data-action="approve-request" data-request-id="${request.id}">Approve</button>
      <button class="danger-button" type="button" data-action="reject-request" data-request-id="${request.id}">Reject</button>
    `;
  }

  if (hasRole("librarian") && request.status === "Approved") {
    return `<button class="ghost-button" type="button" data-action="return-book" data-request-id="${request.id}">Mark Returned</button>`;
  }

  return "-";
}

function renderReports() {
  const borrowed = state.books
    .map((book) => ({ ...book, count: countBorrowed(book.id) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const max = Math.max(1, ...borrowed.map((book) => book.count));

  elements.borrowedReport.innerHTML = borrowed.map((book) => `
    <div class="bar-row">
      <span>${book.title}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(book.count / max) * 100}%"></div></div>
      <strong>${book.count}</strong>
    </div>
  `).join("");

  const active = state.requests.filter((request) => ["Submitted", "Approved"].includes(request.status));
  elements.activeReport.innerHTML = active.length
    ? active.map((request) => {
      const book = state.books.find((item) => item.id === request.requestedBook);
      const user = state.users.find((item) => item.id === request.requestedBy);
      return `
        <div class="status-item">
          <span>${book ? book.title : "Unknown book"} - ${user ? user.name : "Unknown user"}</span>
          <strong>${request.status}</strong>
        </div>
      `;
    }).join("")
    : `<div class="empty-state">No active requests.</div>`;
}

function countBorrowed(bookId) {
  const completed = state.requests.filter((request) => {
    return request.requestedBook === bookId && ["Approved", "Returned"].includes(request.status);
  }).length;
  const book = state.books.find((item) => item.id === bookId);
  return completed + (book ? book.borrowedCount : 0);
}

function renderAdmin() {
  elements.roleList.innerHTML = state.roles.map((role) => `
    <div class="key-item">
      <span>${role.label}</span>
      <strong>${role.technicalName}</strong>
    </div>
  `).join("");

  elements.userList.innerHTML = state.users.map((user) => {
    const role = state.roles.find((item) => item.id === user.role);
    return `
      <div class="key-item">
        <span>${user.name}</span>
        <strong>${role.label}</strong>
      </div>
    `;
  }).join("");

  const aclItems = [
    ["Library Book", "Read", "Students: available only; Librarians: all"],
    ["Library Book", "Create/Update", "Students: denied; Librarians: allowed"],
    ["Book Request", "Read", "Students: own records; Librarians: all"],
    ["Book Request", "Create", "Students and Librarians: allowed"],
    ["Book Request", "Approve/Reject", "Students: denied; Librarians: allowed"]
  ];

  elements.aclList.innerHTML = aclItems.map(([table, operation, rule]) => `
    <div class="acl-item">
      <span><strong>${table}</strong><br>${operation}</span>
      <span>${rule}</span>
    </div>
  `).join("");
}

function submitBookRequest(bookId) {
  const book = state.books.find((item) => item.id === bookId);
  if (!book || book.availability !== "Available") {
    showAlert("This book is not available for request.");
    return;
  }

  const existing = state.requests.some((request) => {
    return request.requestedBook === bookId && request.requestedBy === currentUserId && ["Submitted", "Approved"].includes(request.status);
  });

  if (existing) {
    showAlert("A request for this book is already active for the current student.");
    return;
  }

  state.requests.push({
    id: nextRequestId(),
    requestedBook: bookId,
    requestedBy: currentUserId,
    status: "Submitted",
    requestDate: today(),
    returnDate: ""
  });
  saveState();
  showAlert("Borrow request submitted and routed to the librarian.");
  switchView("requests");
}

function approveRequest(requestId) {
  const request = state.requests.find((item) => item.id === requestId);
  const book = request && state.books.find((item) => item.id === request.requestedBook);
  if (!request || !book) return;

  request.status = "Approved";
  book.borrowedCount += 1;
  book.availability = book.totalCopies <= activeApprovedCount(book.id) ? "Borrowed" : "Available";
  saveState();
  showAlert("Request approved and book availability updated.");
  render();
}

function rejectRequest(requestId) {
  const request = state.requests.find((item) => item.id === requestId);
  if (!request) return;
  request.status = "Rejected";
  saveState();
  showAlert("Request rejected.");
  render();
}

function returnBook(requestId) {
  const request = state.requests.find((item) => item.id === requestId);
  const book = request && state.books.find((item) => item.id === request.requestedBook);
  if (!request || !book) return;

  request.status = "Returned";
  request.returnDate = today();
  book.availability = "Available";
  saveState();
  showAlert("Book returned and availability updated.");
  render();
}

function activeApprovedCount(bookId) {
  return state.requests.filter((request) => request.requestedBook === bookId && request.status === "Approved").length;
}

function openBookDialog(bookId = "") {
  if (!canManageBooks()) {
    showAlert("Only librarians can manage book records.");
    return;
  }

  const book = state.books.find((item) => item.id === bookId);
  elements.bookDialogTitle.textContent = book ? "Edit Book" : "Add Book";
  elements.bookIdInput.value = book ? book.id : "";
  elements.bookCodeInput.value = book ? book.bookId : `BK-${1000 + state.books.length + 1}`;
  elements.titleInput.value = book ? book.title : "";
  elements.authorInput.value = book ? book.author : "";
  elements.categoryInput.value = book ? book.category : "Technology";
  elements.availabilityInput.value = book ? book.availability : "Available";
  elements.copiesInput.value = book ? book.totalCopies : "1";
  elements.bookDialog.showModal();
}

function saveBook(event) {
  event.preventDefault();
  const submitter = event.submitter;
  if (submitter && submitter.value === "cancel") {
    elements.bookDialog.close();
    return;
  }

  const id = elements.bookIdInput.value || `b${Date.now()}`;
  const payload = {
    id,
    bookId: elements.bookCodeInput.value.trim(),
    title: elements.titleInput.value.trim(),
    author: elements.authorInput.value.trim(),
    category: elements.categoryInput.value,
    availability: elements.availabilityInput.value,
    totalCopies: Number(elements.copiesInput.value),
    borrowedCount: 0
  };

  const existingIndex = state.books.findIndex((book) => book.id === id);
  if (existingIndex >= 0) {
    payload.borrowedCount = state.books[existingIndex].borrowedCount;
    state.books[existingIndex] = payload;
  } else {
    state.books.push(payload);
  }

  saveState();
  elements.bookDialog.close();
  showAlert("Book record saved.");
  render();
}

function switchView(viewName) {
  currentView = viewName;
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active-view", view.id === `${viewName}View`);
  });
  elements.navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  elements.viewTitle.textContent = {
    catalog: "Catalog",
    requests: "Requests",
    reports: "Reports",
    admin: "Admin"
  }[viewName];
  render();
}

function handlePageClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, bookId, requestId } = button.dataset;
  if (action === "request-book") submitBookRequest(bookId);
  if (action === "edit-book") openBookDialog(bookId);
  if (action === "approve-request") approveRequest(requestId);
  if (action === "reject-request") rejectRequest(requestId);
  if (action === "return-book") returnBook(requestId);
}

elements.personaSelect.addEventListener("change", (event) => {
  currentUserId = event.target.value;
  showAlert(`Impersonating ${currentUser().name}.`);
  render();
});

elements.navItems.forEach((item) => {
  item.addEventListener("click", () => switchView(item.dataset.view));
});

elements.bookSearch.addEventListener("input", renderCatalog);
elements.requestFilter.addEventListener("change", renderRequests);
elements.addBookBtn.addEventListener("click", () => openBookDialog());
elements.bookForm.addEventListener("submit", saveBook);
elements.resetDemoBtn.addEventListener("click", () => {
  state = structuredClone(seedData);
  currentUserId = state.users[0].id;
  saveState();
  showAlert("Demo data reset.");
  switchView("catalog");
});
document.addEventListener("click", handlePageClick);

render();
