# 🏛️ Nagpur Smart Civic-Pulse
> **"Report. Track. Improve Nagpur."**  
> AI-Powered Urban Grievance Classification and Municipal Operations Portal for Nagpur & Wanadongri.

---

## 🌟 Overview

**Nagpur Smart Civic-Pulse** is an enterprise-grade full-stack urban governance web application built for the **Nagpur Municipal Corporation (NMC)**, **NMRDA**, and **Wanadongri Nagar Parishad**. 

It enables citizens to capture photographic evidence, auto-detect GPS location, and report civic problems across 8 major categories (Roads & Potholes, Drainage, Water Supply, Streetlights, Garbage, Traffic Safety, etc.). A local AI model (connected via LM Studio or smart heuristic fallback) autonomously analyzes each grievance to determine **Category**, **Severity Score (0-100)**, **Urgency Level**, **Responsible Department**, and **Classification Reasoning**, computing a **Smart Priority Score** and generating a tracking ID (`NGP-2026-XXXXXX`).

---

## 🚀 Key Features

1. **Mobile-First Citizen Reporting (`/report`)**:
   - Camera snap & file upload with instant compression & validation.
   - GPS auto-detection + Nagpur landmark presets (Wanadongri YCCE, Medical Square, Sitabuldi, Dharampeth, IT Park, Hingna MIDC, Sadar, Mahal) + interactive pinpoint map.
   - **Duplicate Grievance Detection**: Geospatial radius check (300m) with alert and override capability.
   - Real-time AI classification with instant feedback.

2. **Transparent Lifecycle Tracking (`/track/[id]`)**:
   - Visual 5-stage milestone stepper (`SUBMITTED` → `AI_ANALYZED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED` / `REJECTED`).
   - AI Diagnostic Assessment card with severity gauge (0-100) and model provenance.
   - Municipal field log with timestamps and officer notes.

3. **Citizen Dashboard (`/dashboard`)**:
   - Personal KPI cards (Total, Active Ground Works, Resolved, Critical issues).
   - Real-time status filtering and search.

4. **Municipal Command Operations Center (`/admin`)**:
   - Executive statistics & analytics charts (Grievance by category, Urgency distribution, 7-day trend, Department resolution efficiency).
   - Smart-priority sorted management registry.
   - Administrative modal to inspect high-res photos, re-run AI analysis, reassign departments, update lifecycle statuses, and log official remarks.

5. **Interactive Civic Heatmap (`/map`)**:
   - OpenStreetMap/Leaflet integration centered on Nagpur & Wanadongri.
   - Color-coded urgency pins (Red = Critical, Orange = High, Sky = Medium, Green = Low).
   - Filter by category, urgency, and status with a responsive list fallback.

6. **Local AI Engine via LM Studio (`/lib/ai/classifier.ts`)**:
   - Connects to local LM Studio OpenAI-compatible endpoint (`http://localhost:1234/v1`).
   - Built-in resilient heuristic classifier fallback ensures uninterrupted operation even when offline.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Icons & UI**: Lucide React
- **Mapping**: Leaflet, OpenStreetMap
- **Backend**: Next.js API Routes (Node.js)
- **Database & ORM**: PostgreSQL / SQLite with Prisma ORM
- **Authentication**: JWT, bcryptjs, role-based access control (`CITIZEN`, `ADMIN`)
- **AI Intelligence**: LM Studio Local LLM API (OpenAI compatible) + Intelligent Heuristic Fallback

---

## 📦 Installation & Setup

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd nagpur-civic-pulse
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Review the variables in `.env`:
```env
# Database Connection (SQLite default for zero-config demo, or PostgreSQL)
DATABASE_URL="file:./dev.db"

# JWT Secret for Session Authentication
JWT_SECRET="nagpur_civic_pulse_jwt_secret_2026_super_secure_key"

# LM Studio Local AI Configuration (OpenAI Compatible)
LM_STUDIO_URL="http://localhost:1234/v1"
LM_STUDIO_MODEL="local-model"

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 🗄️ Database Setup & Prisma Migration

### Option A: SQLite (Default Zero-Config Setup)
```bash
# Push schema to SQLite database (creates dev.db)
npx prisma db push

# Seed realistic demo data for Nagpur & Wanadongri
node prisma/seed.js
```

### Option B: PostgreSQL Setup
To connect to an active PostgreSQL database:
1. In `prisma/schema.prisma`, update the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set your PostgreSQL URL in `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/nagpur_civic_pulse?schema=public"
   ```
3. Run migrations and seed:
   ```bash
   npx prisma migrate dev --name init
   node prisma/seed.js
   ```

---

## 🤖 LM Studio Local AI Setup

1. Download and install **[LM Studio](https://lmstudio.ai/)**.
2. Search and load a supported instruction-tuned local model (e.g., `qwen2.5-coder-7b-instruct`, `mistral-7b-instruct`, or `llama-3.2-3b-instruct`).
3. Navigate to the **Local Server** tab in LM Studio.
4. Set the port to `1234` and click **Start Server** (`http://localhost:1234/v1`).
5. Set `LM_STUDIO_MODEL` in `.env` to your loaded model identifier.

> **Note**: If LM Studio is not running, Nagpur Civic-Pulse automatically falls back to its deterministic Smart Heuristic Classifier without failing or dropping requests.

---

## 🏃 Running the Application

Start the local development server:
```bash
npm run dev
```

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 👥 Demo Accounts (Pre-Seeded)

| Role | Email | Password | Name |
| :--- | :--- | :--- | :--- |
| **Municipal Admin** | `admin@nagpurpulse.gov.in` | `admin123` | Shri Rajesh Deshmukh, IAS (Addl. Municipal Commissioner) |
| **Citizen (Demo)** | `citizen@nagpur.in` | `citizen123` | Aarav Sharma (Medical Square Resident) |
| **Citizen 2** | `priya.kulkarni@wanadongri.org` | `citizen123` | Dr. Priya Kulkarni (Wanadongri) |
| **Citizen 3** | `rohit.wanjari@nagpur.in` | `citizen123` | Rohit Wanjari (Sitabuldi) |

> 💡 **Quick 1-Click Demo Login**: Click the **"Demo Switcher"** button in the top navigation bar or the login screen to instantaneously switch between Citizen and Admin roles without typing credentials!

---

## 📡 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a citizen or admin account |
| `POST` | `/api/auth/login` | Login and receive HTTP-only JWT session |
| `GET` | `/api/auth/me` | Retrieve current authenticated user profile |
| `POST` | `/api/auth/logout` | End session and clear auth cookies |
| `POST` | `/api/upload` | Upload photographic grievance evidence |
| `POST` | `/api/complaints/check-duplicate` | GIS duplicate detection within 300m radius |
| `GET` | `/api/complaints` | Filtered list of complaints with priority sorting |
| `POST` | `/api/complaints` | Submit grievance, execute AI classification, generate tracking ID |
| `GET` | `/api/complaints/:id` | Fetch complaint with full timeline & AI diagnosis |
| `PATCH` | `/api/complaints/:id` | Update department assignment and priority (Admin) |
| `POST` | `/api/complaints/:id/status` | Advance lifecycle status with field remarks (Admin) |
| `POST` | `/api/complaints/:id/analyze` | Re-run AI classification on existing record |
| `GET` | `/api/dashboard/stats` | Executive KPI counters |
| `GET` | `/api/dashboard/analytics` | Charts data: categories, urgency, trends, departments |
| `GET` | `/api/map/complaints` | Geospatial complaints list for Leaflet map markers |
| `GET` | `/api/departments` | Active municipal departments directory |

---

## 🏛️ Municipal Architecture

```
Citizen Mobile / Web App
        ↓
Next.js 14 Frontend UI
        ↓
Backend Route Handlers & Zod Validation
        ↓
Local AI Classifier Service (/lib/ai/classifier.ts)
        ↓
LM Studio OpenAI-Compatible API (:1234)
   [Fallback: Smart Heuristic Rule Engine]
        ↓
Structured Diagnosis (Category, Urgency, Severity 0-100, Dept, Reason)
        ↓
Prisma ORM Persistence (PostgreSQL / SQLite)
        ↓
Real-Time Citizen Timeline & Municipal Operations Command Center
```

---

## 📜 License
Developed for Nagpur Municipal Corporation (NMC), NMRDA, and Wanadongri Smart City initiatives.
