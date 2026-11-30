# StudyTrack — CRUD learning reference

StudyTrack is a student assignment directory. It uses Express, EJS, Bootstrap and MongoDB/Mongoose to demonstrate create, read, update and delete operations. The public directory displays all documents. The editor account is required for changes.

## Run locally

1. Install Node.js 22 or 24 and open this folder in VS Code.
2. Run `npm install`.
3. Run `cp .env.example .env` and fill the values in `.env`. Use an Atlas connection string and a unique editor password of at least 12 characters. Do not commit `.env`.
4. Run `npm start` and visit http://localhost:3000.
5. Click Add assignment and enter the editor credentials when the browser prompts. Test create, edit, delete/cancel and reload.

## Structure

- `app.js`: Express configuration, middleware, router mounting, startup and errors.
- `config/database.js`: reads the MongoDB URI from environment variables and connects.
- `models/Assignment.js`: Mongoose schema and model.
- `routes/assignments.js`: HTTP route definitions.
- `controllers/assignments.js`: validation and database CRUD operations.
- `middleware/security.js`: editor authentication and same-site CSRF token checks.
- `views/`: EJS templates; header and footer are shared partials.
- `public/css/style.css`: custom visual design on top of Bootstrap.
- `public/js/confirm.js`: browser confirmation before deletion.
- `.env.example`: blank configuration template; `.gitignore` excludes secrets.

## Routes

| Method | URL | Purpose |
|---|---|---|
| GET | / | Splash page |
| GET | /assignments | Public list |
| GET | /assignments/new | Create form (editor) |
| POST | /assignments | Create (editor) |
| GET | /assignments/:id/edit | Edit form (editor) |
| POST | /assignments/:id/edit | Update (editor) |
| POST | /assignments/:id/delete | Delete (editor) |


