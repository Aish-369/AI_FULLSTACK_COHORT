# CampusDesk — Student Management CRUD

A responsive student management dashboard built with **React + Vite**, **Axios**, and **JSON Server 0.17.4**. It supports creating, viewing, editing, deleting, searching, and filtering student records.

## Features

- Create, read, update and delete student records without page reloads.
- Axios instance configured in `src/api.js` with `http://localhost:5000` as its base URL.
- Controlled form inputs, required-field checks, email validation, and numeric fee validation.
- Loading and API error states, delete confirmation, and success notifications.
- Search by student name, email, or city; filter by course.
- Dashboard summary cards and responsive layout.
- Sample student data in `db.json`.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Clone this repository and open its folder:

   ```bash
   git clone https://github.com/YOUR_USERNAME/student-crud.git
   cd student-crud
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start JSON Server in a terminal:

   ```bash
   npm run server
   ```

   API endpoint: `http://localhost:5000/students`

4. Start the React app in a second terminal:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Other commands

```bash
npm run build    # Production build
npm run preview  # Preview production build
```

## Project structure

```text
student-crud/
├── db.json
├── index.html
├── package.json
├── README.md
└── src/
    ├── api.js
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

## Notes

- JSON Server stores data in `db.json`; keep the server running while using the app.
- This is a learning CRUD project. It does not include authentication or production database security.
