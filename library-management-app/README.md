# ServiceNow Library Management Project Prototype

This is a dependency-free browser prototype for the ServiceNow Library Management System project.

## Features

- Student and Librarian roles
- Demo users for impersonation
- Library Book records with Book ID, Title, Author, Category, Availability Status, and Total Copies
- Book Request records with Requested Book, Requested By, Request Status, Request Date, and Return Date
- Role-based behavior matching the planned ServiceNow ACLs
- Student request submission
- Librarian request approval, rejection, and return handling
- Automatic book availability updates
- Reports for Most Borrowed Books and Active Book Requests
- Admin view documenting roles, users, and ACL rules

## How to Run

Open `index.html` in a browser.

No installation, server, or internet connection is required.

## Demo Flow

1. Select `Asha Student` in the Impersonate dropdown.
2. Open Catalog and submit a request for an available book.
3. Switch to `Meera Librarian`.
4. Open Requests and approve or reject the submitted request.
5. Confirm book availability and reports update automatically.

## Mapping to ServiceNow

| Prototype Area | ServiceNow Equivalent |
|---|---|
| Persona dropdown | User impersonation |
| Student/Librarian role checks | ServiceNow Roles and ACLs |
| Catalog | Library Book custom table |
| Requests | Book Request custom table |
| Approve/Reject buttons | Flow Designer approval action |
| Availability updates | Flow Designer or Business Rule updates |
| Reports tab | ServiceNow Reports |

