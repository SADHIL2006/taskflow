# ⚡ TaskFlow API — MongoDB Version

A REST API with JWT authentication, Role-Based Access Control, and a Vanilla JS frontend.

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up `.env`
```bash
cp .env.example .env
```
Edit `.env`:
```
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=any-random-secret-string
PORT=5000
```

### 3. Seed demo users (optional)
```bash
npm run seed
```

### 4. Start the server
```bash
npm run dev
```

Open **http://localhost:5000**

## 📖 API Docs
Swagger UI → **http://localhost:5000/api/v1/docs**

## 🔑 Demo Accounts
| Email | Password | Role |
|-------|----------|------|
| admin@taskflow.dev | Admin@1234 | Admin |
| user@taskflow.dev | User@1234 | User |

## 📡 API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/login | Login → JWT |
| POST | /api/v1/auth/logout | Logout |
| GET | /api/v1/auth/me | Current user |

### Tasks (requires JWT)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/tasks | List (paginated, filtered) |
| POST | /api/v1/tasks | Create |
| GET | /api/v1/tasks/:id | Get by ID |
| PATCH | /api/v1/tasks/:id | Update |
| DELETE | /api/v1/tasks/:id | Delete |
| GET | /api/v1/tasks/stats | Stats |

### Users (admin only)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/users | List all users |
| PATCH | /api/v1/users/:id/role | Change role |
| PATCH | /api/v1/users/:id/deactivate | Deactivate |
| DELETE | /api/v1/users/:id | Delete user + tasks |

## 📁 Structure
```
taskflow-api/
├── public/
│   └── index.html       # Frontend SPA
├── src/
│   ├── config/db.js     # MongoDB connection
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   └── users.js
│   ├── swagger.js
│   ├── seed.js
│   └── index.js         # Entry point
├── .env.example
└── package.json
```
