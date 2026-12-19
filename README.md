# Campus Lost & Found

A full-stack web app for reporting and recovering lost/found items on campus.

- **Backend:** Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, MySQL
- **Frontend:** React, React Router, Bootstrap, Axios

## Features
- User registration and login (JWT authentication)
- Report lost/found items with photo upload
- Browse items with keyword search and filters (type, category, location, status)
- Secret verification question: contact details are revealed only after a correct answer
- Auto-matching alerts: when a lost item matches a found item (category/location/keyword overlap), it appears on the dashboard
- 3 relational database tables: `users`, `items`, `claims`

## Project structure
```text
backend/    Spring Boot API (port 8080)
frontend/   React app (port 3000)
```

## Prerequisites
- Java 17+
- Maven 3.9+
- Node.js 18+ and npm
- MySQL 8+

## 1) Backend setup

1. Create a MySQL database user (or use an existing one) and update credentials in:
   - `backend/src/main/resources/application.properties`
   - Set `spring.datasource.username` and `spring.datasource.password`
   - Optionally change `app.jwt.secret` to a long random value

2. Start the backend:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

The API will run at `http://localhost:8080`. Tables are created automatically (`ddl-auto=update`).

### Main API endpoints
- `POST /api/auth/register` – register
- `POST /api/auth/login` – login (returns JWT)
- `GET /api/auth/me` – current user
- `GET /api/items` – list/search items (`keyword`, `type`, `category`, `location`, `status`)
- `POST /api/items` – create item (multipart, includes `photo`)
- `GET /api/items/{id}` – item details
- `POST /api/items/{id}/verify` – verify secret answer, reveal contact details
- `GET /api/items/mine` – my items
- `GET /api/alerts` – auto-match alerts for my open items
- `GET /api/claims/mine` – my approved claims

## 2) Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will run at `http://localhost:3000` (Vite).

To point the frontend at a different API base, set `VITE_API_URL` (defaults to `http://localhost:8080/api`). For example, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:8080/api
```

## How verification & matching work
- **Secret verification:** each item stores a secret question and a hashed answer. When someone answers correctly via `/api/items/{id}/verify`, a `Claim` record is created (approved) and the poster's contact details are returned.
- **Auto-matching:** when viewing the dashboard (and conceptually on new reports), the backend compares a user's open items against opposite-type open items and scores matches by category, location, and keyword overlap. Matches are shown as alerts.

## Notes
- Uploaded photos are stored in `backend/uploads/` and served from `/api/files/{filename}`.
- For production, use a strong `app.jwt.secret`, restrict CORS, and configure durable file storage.
