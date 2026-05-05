# 🚀 TaskFlow — Team Task Manager (Full-Stack MERN App)

A production-ready full-stack web application for teams to create projects, assign tasks, and track progress with **role-based access control** (Admin / Member).

> Built with **MongoDB, Express, React, Node.js (MERN)** + **JWT Auth** + **Tailwind CSS** — deployed on **Railway**.

---

## 📸 Features

- 🔐 **Authentication** — Signup / Login with JWT (bcrypt-hashed passwords)
- 👥 **Role-Based Access Control** — Admin vs Member permissions
- 📁 **Project Management** — Create, edit, delete projects (Admin only)
- 👤 **Team Management** — Add/remove team members from projects
- ✅ **Task Management** — Create, assign, prioritize, and set due dates
- 📊 **Kanban-style Board** — Drag tasks between Todo / In Progress / Done
- 📈 **Dashboard** — Stats for total, todo, in-progress, done, overdue, and assigned-to-me tasks
- ⚠️ **Overdue Detection** — Automatic flagging of tasks past their due date
- 🎨 **Polished UI** — Tailwind CSS with responsive design
- 🌐 **REST API** — Clean, well-validated endpoints

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, React Router, Tailwind CSS, Axios, react-hot-toast |
| **Backend** | Node.js, Express 4, JWT (jsonwebtoken), bcryptjs, express-validator |
| **Database** | MongoDB (Mongoose ODM) |
| **Deployment** | Railway (full-stack single-service) |

---

## 📂 Project Structure

```
team-task-manager/
├── backend/
│   ├── config/db.js                  # MongoDB connection
│   ├── controllers/                  # Route handlers
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT verify + role guard
│   │   └── errorMiddleware.js
│   ├── models/                       # Mongoose schemas
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── utils/generateToken.js
│   ├── server.js                     # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/               # Navbar, ProtectedRoute
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/                    # Login, Register, Dashboard, Projects, ProjectDetail, MyTasks
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── package.json                      # Root (Railway deploy scripts)
├── railway.toml                      # Railway config
├── nixpacks.toml                     # Nixpacks build config
├── .gitignore
├── .env.example
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Create user account |
| `POST` | `/api/auth/login` | Public | Sign in |
| `GET`  | `/api/auth/me` | Private | Get current user |
| `GET`  | `/api/auth/users` | Private | List all users |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET`    | `/api/projects` | Private | List accessible projects |
| `POST`   | `/api/projects` | Admin | Create project |
| `GET`    | `/api/projects/:id` | Private | Get project details |
| `PUT`    | `/api/projects/:id` | Admin/Owner | Update project |
| `DELETE` | `/api/projects/:id` | Admin | Delete project + cascade tasks |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET`    | `/api/tasks` | Private | List tasks (filter: `?project=`, `?mine=true`, `?status=`) |
| `POST`   | `/api/tasks` | Admin/Owner | Create task |
| `GET`    | `/api/tasks/:id` | Private | Get task |
| `PUT`    | `/api/tasks/:id` | Member can update own status; Admin/Owner full edit |
| `DELETE` | `/api/tasks/:id` | Admin/Owner | Delete task |
| `GET`    | `/api/tasks/dashboard/stats` | Private | Dashboard counts |

---

## ⚙️ Local Setup (VS Code)

### Prerequisites
- **Node.js 18+** ([download](https://nodejs.org))
- **MongoDB** — Use a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (or local MongoDB)
- **Git**

### 1️⃣ Clone & Open in VS Code
```bash
git clone https://github.com/<YOUR_USERNAME>/team-task-manager.git
cd team-task-manager
code .
```

### 2️⃣ Configure Environment
Create **`backend/.env`** from the template:
```bash
cp .env.example backend/.env
```
Then open `backend/.env` and fill in:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/team_task_manager
JWT_SECRET=any_long_random_string_here
```

> 💡 Generate a strong JWT secret with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 3️⃣ Install Dependencies
From the **root** folder, run:
```bash
npm run install-all
```
This installs backend + frontend deps in one go. Or do it manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4️⃣ Run in Development (two terminals)

**Terminal 1 — Backend** (http://localhost:5000)
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend** (http://localhost:5173)
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** — the Vite dev server proxies `/api` calls to the backend automatically.

### 5️⃣ Build for Production (test locally)
```bash
# Build the frontend
cd frontend && npm run build && cd ..

# Run backend in production mode (serves built frontend)
cd backend
NODE_ENV=production npm start
```
Visit http://localhost:5000 — both API and UI are now served from the same port. ✨

---

## 🚀 Deploy to Railway (Step-by-Step)

### A. Push Code to GitHub

```bash
# Initialize git in your project folder
git init
git add .
git commit -m "Initial commit: Team Task Manager"

# Create a new repo on github.com (don't add README/license — keep it empty)

# Connect and push
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/team-task-manager.git
git push -u origin main
```

### B. Set Up MongoDB Atlas (Free Tier)

1. Go to **https://www.mongodb.com/cloud/atlas** and create a free account.
2. Create a free **M0 Cluster** (any region).
3. **Database Access** → Add a new database user (username + password). Copy these.
4. **Network Access** → Add IP `0.0.0.0/0` (allow access from anywhere — Railway needs this).
5. **Connect** → **Drivers** → Copy the connection string. It looks like:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   Replace `<password>` with your real password and append `/team_task_manager` before the `?`:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/team_task_manager?retryWrites=true&w=majority
   ```

### C. Deploy on Railway

1. Go to **https://railway.com** → Sign in with GitHub.
2. Click **"New Project"** → **"Deploy from GitHub repo"**.
3. Select your `team-task-manager` repo.
4. Railway auto-detects the Node app via `nixpacks.toml`.
5. Go to your service's **"Variables"** tab and add:

   | Variable | Value |
   |----------|-------|
   | `MONGO_URI` | Your Atlas connection string |
   | `JWT_SECRET` | A long random string |
   | `NODE_ENV` | `production` |

6. Go to **"Settings"** → **"Networking"** → **"Generate Domain"**.
   Railway gives you a public URL like `https://team-task-manager-production.up.railway.app`.

7. Wait for the deploy to finish (build logs in the Deployments tab). 🎉

8. Open the live URL — your app is live!

### D. Updating Your Deployed App

Every push to `main` triggers an automatic redeploy:
```bash
git add .
git commit -m "feat: <your change>"
git push
```

---

## 🧪 First-Time User Walkthrough

1. **Open the live URL** → You'll be redirected to `/login`.
2. **Click "Create one"** → Register the **first user as Admin** (only Admins can create projects).
3. **Register a second user as Member** in another browser/incognito window.
4. **Login as Admin** → Go to **Projects** → **+ New Project** → Add the Member as a team member.
5. **Open the project** → Create tasks and assign them to the Member.
6. **Switch to the Member account** → Open **My Tasks** → Update task statuses.
7. **Check the Dashboard** → See live stats including overdue tasks.

---

## 🔐 Role-Based Permissions Summary

| Action | Admin | Owner | Member | Other Users |
|--------|:-----:|:-----:|:------:|:-----------:|
| View all projects | ✅ | ❌ | ❌ | ❌ |
| Create project | ✅ | — | ❌ | ❌ |
| Edit/Delete project | ✅ | ✅ | ❌ | ❌ |
| Add team members | ✅ | ✅ | ❌ | ❌ |
| Create task | ✅ | ✅ | ❌ | ❌ |
| Edit task fully | ✅ | ✅ | ❌ | ❌ |
| Update own task status | ✅ | ✅ | ✅ | ❌ |
| Delete task | ✅ | ✅ | ❌ | ❌ |
| View project | ✅ | ✅ | ✅ (if member) | ❌ |

> **Owner** = the user who created the project.

---

## 📡 Sample API Calls (curl)

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"secret123","role":"Admin"}'

# Login (returns JWT token)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"secret123"}'

# Create project (use token from login response)
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Q4 Launch","description":"Marketing site"}'
```

---

## 🛠 Troubleshooting

| Issue | Fix |
|-------|-----|
| `MongoDB connection error` | Check MONGO_URI — confirm IP whitelist `0.0.0.0/0` in Atlas |
| `401 Unauthorized` everywhere | Token expired or missing — sign in again |
| Railway build fails | Ensure Node 18+ specified — check `nixpacks.toml` exists in repo root |
| Frontend can't reach API in dev | Ensure backend is running on port 5000 (Vite proxies there) |
| Blank page on Railway | Confirm `NODE_ENV=production` env var is set |

---

## 🎬 Demo Video Checklist (2–5 min)

Record covering:
1. Sign up two users (Admin + Member)
2. Admin creates a project & adds the Member
3. Admin creates 2-3 tasks with priorities & due dates
4. Switch to Member — show My Tasks + status update
5. Open Dashboard — explain stats
6. Show role-restriction (Member can't see "+ New Project" button)
7. Quickly walk through code structure in VS Code

---

## 📦 Submission Checklist

- ✅ **Live URL**: `https://<your-app>.up.railway.app`
- ✅ **GitHub repo**: `https://github.com/<your-username>/team-task-manager`
- ✅ **README** (this file)
- ✅ **Demo video** (2–5 min) — upload to Loom / YouTube / Drive

---

## 📄 License

MIT — feel free to use this as a starting point for your own projects.

---

**Built with ❤️ — Happy shipping!** 🚀
