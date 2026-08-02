# Standalone Dual-Provider Node.js Auth Backend

This backend is a standalone Node.js Express server implementing a complete role-based authentication API (`ADMIN`, `STUDENT`, `FOUNDER`) that can run on either **Firebase** or **Supabase (PostgreSQL)**, toggleable via a single environment variable.

---

## Features

- **Standard REST API**: Simple, cookie/token-based endpoints for login, signup, and profile retrieval.
- **Dual-Database Support**: Implementations for both Firestore and PostgreSQL (Supabase) databases.
- **Role-based Support**: Native workflows for Students, Founders, and Admins.
- **Admin Security**: Validates against a secret registration token to prevent unauthorized access.

---

## Setup Instructions

### 1. Installation
Install dependencies inside the `/backend` directory:
```bash
cd backend
npm install
```

### 2. Configuration
Copy `.env.example` to `.env` and fill out the parameters:
```bash
cp .env.example .env
```
Choose your database provider by setting:
```env
DATABASE_PROVIDER=firebase   # Or: supabase
```

---

## Database Setup

### Option A: Firebase Setup
Ensure your Firebase console has **Email/Password** Auth enabled. Provide your project ID and Service Account JSON key inside `.env` as a JSON string:
```env
FIREBASE_SERVICE_ACCOUNT_KEY='{"type": "service_account", ...}'
```

### Option B: Supabase (PostgreSQL) Setup
Ensure you run the database setup scripts located in `schema.sql` inside the SQL Editor of your Supabase console or by running migrations on PostgreSQL. Then provide your credentials:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
DATABASE_URL=postgresql://postgres:password@db.supabase.co:5432/postgres
```

---

## Running the Server

Start in development mode (runs on port `5001` by default using nodemon):
```bash
npm run dev
```

---

## API Endpoints

### 1. Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "email": "student@cbit.ac.in",
    "password": "password123",
    "name": "Jane Doe",
    "role": "STUDENT", // "STUDENT" | "FOUNDER" | "ADMIN"
    // Conditional Fields
    "program": "Computer Science", // Required if role = STUDENT
    "year": "3rd Year", // Required if role = STUDENT
    "company": "EduTech Corp", // Required if role = FOUNDER
    "startupStage": "Pre-seed", // Required if role = FOUNDER
    "adminSecret": "cbit_admin_2026" // Required if role = ADMIN
  }
  ```

### 2. Login User
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "email": "student@cbit.ac.in",
    "password": "password123"
  }
  ```

### 3. Get User Profile (Protected)
- **URL**: `/api/auth/me`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <token_string>`
