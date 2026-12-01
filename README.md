<div align="center">

# 🔍 FindIt – Campus Lost & Found Hub

**Lost something on campus? Let's bring it back.**

A full-stack MERN platform that connects people who lost items with people who found them, with a smart matching engine, a secure claim workflow and an admin analytics panel.

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## 📸 Screenshots

> _Add screenshots to a `docs/screenshots/` folder and update the paths below._

| Landing page | Browse items |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Browse items](docs/screenshots/browse.png) |

| Item details & smart matches | User dashboard |
|---|---|
| ![Item details](docs/screenshots/item-details.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Report an item | Admin analytics |
|---|---|
| ![Report item](docs/screenshots/report-item.png) | ![Admin overview](docs/screenshots/admin.png) |

---

## 📖 Overview

On a busy campus, lost items usually end up in a drawer at some office, or in a WhatsApp group where messages get buried within minutes. **FindIt** replaces that with one searchable place:

1. **Report:** anyone can post a *lost* or *found* item with a photo, category, colour, location and date.
2. **Smart Match:** every new report is automatically scored against open reports of the opposite type. Strong matches notify the owner instantly.
3. **Claim:** the owner (or finder) submits a claim with proof of ownership.
4. **Recover:** the reporter reviews the claim, approves it, and the item is marked as recovered, with a recovery record kept for the history.

Admins get a moderation panel with live statistics and charts.

---

## ✨ Features

### 🌐 Public site
- Landing page with live campus statistics (animated counters), a "How it works" section and the latest reports
- **Browse Items** with debounced keyword search, Lost/Found toggle, category, status and sort filters, pagination, and filters kept in the URL so searches can be shared
- **Item Details** page with photo (or a category placeholder), identifying details, reporter card and a **Smart Matches** section showing score rings and the reasons for each match

### 🔐 Authentication
- Register and login with JWT; passwords hashed with bcrypt
- Client-side validation, show/hide password, demo-account quick fill
- Role-based routing: students go to `/dashboard`, admins go to `/admin`

### 👤 User dashboard
- **Overview:** welcome banner, personal stats, Smart Match alerts and a recent-activity timeline
- **Report Item:** Lost/Found toggle, category tiles, colour swatches, location suggestions, drag-and-drop photo upload, and an edit mode at `/report/edit/:id`
- **My Reports:** grid or table view, type tabs, status filters, edit and delete
- **My Claims:** claim status; approved claims show the other person's contact details for the handover
- **Claims Received:** claims grouped by item, with Approve / Reject (confirmation dialog)
- **Notifications:** filters (All / Unread / Matches), mark as read, mark all as read
- **Profile:** avatar upload, editable details, personal statistics
- Notification bell with unread badge that refreshes every 30 s and when the tab regains focus

### 🛡️ Admin panel
- **Overview:** 6 KPI cards, reports-per-month area chart, category donut chart, Lost vs Found vs Recovered bar chart, recovery-rate ring, recent reports and pending claims
- **Manage Reports:** search, filter, view, delete (cascades to claims and notifications)
- **Manage Claims:** search, status filter, approve or reject any claim
- **Manage Users:** search, role filter, report counts, delete (admins and your own account are protected)

### 🎨 Design
- Bright, rich purple design system (violet → purple → fuchsia gradient, Plus Jakarta Sans)
- Fully responsive: mobile drawer sidebar, horizontally scrollable tables
- Skeleton loaders, empty states, toasts, page fade-in transitions and a per-page browser tab title

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS 3, Axios, Recharts, lucide-react, react-toastify |
| **Backend** | Node.js, Express 4 (ES modules), Mongoose 8 |
| **Database** | MongoDB (local or Atlas) |
| **Auth & security** | JSON Web Tokens, bcryptjs, role-based middleware |
| **File uploads** | Multer 2: images only (JPG/PNG/WEBP), 5 MB limit, served from `/uploads` |
| **Tooling** | nodemon, morgan, dotenv |

---

## 🧠 Smart Matching Algorithm

The matching engine (`backend/utils/matchEngine.js`) runs **every time a report is created**. It compares the new report against all **open** reports of the **opposite type** (lost ↔ found), skipping the reporter's own reports, and gives each pair a score out of 100:

| Criterion | Points | How it is calculated |
|---|---|---|
| **Category** | 40 | Same category |
| **Colour** | 20 | Case-insensitive partial match (`"Blue"` ↔ `"Navy Blue"`) or a shared colour word |
| **Location** | 0–20 | Keyword overlap ÷ size of the smaller keyword set × 20 (`"Central Library"` ↔ `"Central Library Reading Hall"` = 20) |
| **Date proximity** | 0–20 | Within 7 days = 20; fades linearly to 0 at 14 days |
| **Keyword bonus** | 0–10 | +2 for each meaningful word shared by item name and description (stop-words removed) |
| **Total** | **max 100** | Sum, capped at 100 |

**What happens with the score:**

| Score | Result |
|---|---|
| **≥ 60** | The owner of the **lost** report gets an instant notification: _"Possible match found (85%) for your Black Wallet"_, linking to the found item |
| **≥ 40** | Shown in the **Smart Matches** section on the Item Details page, with a colour-coded score ring and reasons (_Same category · Similar colour · Nearby location_) |
| **< 40** | Hidden |

Each match also returns a per-criterion `breakdown`, so the UI can explain *why* two items match.

---

## 🗂️ Folder Structure

```
findit/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/               # Route handlers (auth, reports, claims, notifications, admin, stats)
│   ├── middleware/
│   │   ├── authMiddleware.js      # protect, adminOnly, owner/admin check
│   │   ├── uploadMiddleware.js    # Multer image upload
│   │   └── errorMiddleware.js     # 404 + central error handler
│   ├── models/                    # User, Report, Claim, Notification, RecoveryRecord
│   ├── routes/                    # Express routers mounted under /api
│   ├── seed/
│   │   └── seed.js                # Demo data (users, reports, claims, notifications)
│   ├── uploads/                   # Uploaded images (git-ignored, served at /uploads)
│   ├── utils/
│   │   ├── matchEngine.js         # ⭐ Smart matching algorithm
│   │   └── ...                    # asyncHandler, ApiError, generateToken, fileHelpers
│   ├── .env.example
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/axios.js           # Axios instance + JWT interceptor
    │   ├── components/
    │   │   ├── ui/                # Button, Card, Input, Select, Badge, StatCard, Modal, Tabs, Skeleton…
    │   │   ├── layout/            # Navbar, Footer, PublicLayout, DashboardLayout, NotificationMenu
    │   │   ├── admin/Charts.jsx   # Recharts visualisations
    │   │   └── ...                # ItemCard, MatchScore, ImageDropzone, EditReportModal, ConfirmModal…
    │   ├── context/AuthContext.jsx
    │   ├── hooks/                 # useDebounce, useCountUp, useUnreadCount, useDocumentTitle…
    │   ├── pages/
    │   │   ├── dashboard/         # Overview, MyReports, MyClaims, ClaimsReceived, Notifications, Profile
    │   │   ├── admin/             # AdminOverview, AdminReports, AdminClaims, AdminUsers
    │   │   └── ...                # Landing, Login, Register, Browse, ItemDetails, ReportItem, NotFound
    │   ├── utils/                 # constants.js, helpers.js
    │   ├── App.jsx                # Routes
    │   ├── index.css              # Design system classes
    │   └── main.jsx
    ├── tailwind.config.js         # Theme tokens (colours, shadows, animations)
    └── .env.example
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** and npm
- **MongoDB**, either a local installation or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd findit
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/findit
JWT_SECRET=replace_with_a_long_random_secret_string
CLIENT_URL=http://localhost:5173
```

Seed the database with demo data, then start the API:
```bash
npm run seed                  # clears the collections and inserts demo data
npm run dev                   # http://localhost:5000  (nodemon)
```

### 3. Frontend setup
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev                   # http://localhost:5173
```

### Available scripts

| Location | Command | Description |
|---|---|---|
| `backend/` | `npm run dev` | Start the API with nodemon |
| `backend/` | `npm start` | Start the API with node |
| `backend/` | `npm run seed` | Reset the database and load demo data |
| `frontend/` | `npm run dev` | Start the Vite dev server |
| `frontend/` | `npm run build` | Production build into `dist/` |

---

## 🔑 Demo Accounts

Created by `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@findit.com` | `admin123` |
| Student | `aarav@findit.com` | `123456` |
| Student | `priya@findit.com` | `123456` |
| Student | `rohan@findit.com` | `123456` |
| Student | `sneha@findit.com` | `123456` |
| Student | `karthik@findit.com` | `123456` |

**Suggested demo flow:**
1. Log in as **Aarav** and open the match alert for his lost wallet.
2. Report a new *found* item and watch the "possible matches" toast.
3. Log in as **Priya** and approve the pending claim in **Claims Received**.
4. Log in as **Admin** to see the charts update.

---

## 📡 API Reference

All endpoints are prefixed with `/api`. 🔒 = requires `Authorization: Bearer <token>`, 🛡️ = admin only.

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a student account |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/auth/me` | 🔒 | Current user |
| PUT | `/auth/profile` | 🔒 | Update profile (multipart, optional `avatar`) |

### Reports
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/reports` | Public | List with `search`, `type`, `category`, `status`, `sort`, `page`, `limit` |
| GET | `/reports/my` | 🔒 | My reports (with pending-claim counts) |
| GET | `/reports/:id` | Public | Report details with reporter |
| GET | `/reports/:id/matches` | Public | Scored potential matches |
| POST | `/reports` | 🔒 | Create report (multipart, optional `image`); runs smart matching |
| PUT | `/reports/:id` | 🔒 Owner / 🛡️ | Update report |
| DELETE | `/reports/:id` | 🔒 Owner / 🛡️ | Delete report (cascades) |

### Claims
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/claims` | 🔒 | Claim a report (not your own; no duplicate pending claim) |
| GET | `/claims/my` | 🔒 | Claims I made |
| GET | `/claims/received` | 🔒 | Claims on my reports |
| PUT | `/claims/:id/approve` | 🔒 Owner / 🛡️ | Approve: report recovered, other pending claims rejected, recovery record created |
| PUT | `/claims/:id/reject` | 🔒 Owner / 🛡️ | Reject a claim |

### Notifications
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/notifications` | 🔒 | My notifications (newest first) |
| GET | `/notifications/unread-count` | 🔒 | Unread count |
| PUT | `/notifications/:id/read` | 🔒 | Mark one as read |
| PUT | `/notifications/read-all` | 🔒 | Mark all as read |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/stats` | 🛡️ | Counts, reports by category, reports per month (6 months) |
| GET | `/admin/users` | 🛡️ | All users with report counts |
| DELETE | `/admin/users/:id` | 🛡️ | Delete a user and their data |
| GET | `/admin/reports` | 🛡️ | All reports (same filters as `/reports`) |
| GET | `/admin/claims` | 🛡️ | All claims (optional `status`) |

### Public stats
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/stats/public` | Public | Total reports, recovered items and user count for the landing page |

---

## 🔮 Future Scope

- **Real-time notifications with Socket.io:** push match and claim alerts instantly instead of polling
- **Email alerts:** send match and claim updates by email (e.g. Nodemailer or SendGrid)
- **QR codes for found items:** print a QR label for items handed to the lost & found desk; scanning it opens the item page
- **Image-based matching with AI:** compare uploaded photos with image embeddings to improve match accuracy
- **Mobile app:** a React Native client with camera upload and push notifications

---

## 📄 License

This project was built as an academic project. Feel free to use it for learning purposes.
