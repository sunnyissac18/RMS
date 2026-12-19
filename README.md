# JobFlow — Recruitment & Job Management Platform

A modern, production-ready Full-Stack Job Portal built with **Spring Boot 3**, **React (Vite)**, **MySQL 8**, and **Keycloak 25 (OAuth2 / OIDC / PKCE)**.

---

## 🏗 Architecture Overview

```
                           +----------------------------+
                           |    Keycloak IAM (Port 8180) |
                           |    Realm: `job-portal`      |
                           +--------------+-------------+
                                          |
                OIDC / PKCE Tokens        | Public Keys / Token Introspection
             +----------------------------+-----------------------------+
             |                                                          |
             v                                                          v
+------------------------+      JWT Bearer Token Auth       +-------------------------+
|   React 19 Frontend    | ===============================> |  Spring Boot 3 Backend  |
|      (Port 5173)       |     (Axios Interceptor +         |       (Port 8080)       |
| Keycloak-JS, Router 7  |      Auto Token Refresh)         |  OAuth2 Resource Server |
+------------------------+                                  +------------+------------+
                                                                         |
                                                                         | JPA / Hibernate / MySQL
                                                                         v
                                                            +-------------------------+
                                                            |     MySQL 8 Database    |
                                                            |       (Port 3306)       |
                                                            +-------------------------+
```

---

## 🚀 Key Features

1. **Enterprise Identity & Access Management (Keycloak 25)**:
   - Realm: `job-portal`
   - Public Client (`job-portal-frontend`) with **PKCE (Proof Key for Code Exchange)**
   - Bearer-only Resource Server (`job-portal-backend`)
   - Pre-configured Roles: `candidate`, `recruiter`, `admin`
   - Default role composite: new self-registered users automatically receive the `candidate` role
   - Test accounts pre-seeded with password `password123`

2. **Secure Spring Boot 3 Backend**:
   - OAuth2 Resource Server reading JWTs signed by Keycloak
   - Custom `KeycloakRoleConverter` parsing roles from `realm_access.roles` into Spring Security `ROLE_*` authorities
   - Client user IDs are **never trusted**: Candidate & Recruiter IDs are strictly extracted server-side from JWT `sub` claim
   - Fine-grained URL-level & method-level security:
     - `GET /api/jobs/**` — Public or any authenticated user
     - `POST /api/jobs/**`, `PUT /api/jobs/**`, `DELETE /api/jobs/**` — Recruiter only
     - `POST /api/applications`, `GET /api/applications/my-applications` — Candidate only
     - `GET /api/applications/job/{jobId}`, `PATCH /api/applications/{id}/status` — Recruiter only
     - `/api/admin/**` — Admin only

3. **Database Architecture & Models**:
   - Tables: `users_profile`, `company`, `job`, `application`, `skill`, `job_skill`
   - Unique application constraint `(job_id, applicant_id)` prevents duplicate applications
   - Foreign keys with cascade rules ensuring data integrity

4. **React Frontend**:
   - Built with Vite, modern dark-mode glassmorphic theme, responsive design
   - `keycloak-js` integration with silent SSO token refresh
   - Axios interceptor automatically injecting active Bearer token
   - Role-based route guards (`ProtectedRoute`)
   - Candidate features: Browse/filter jobs, view job details, apply with resume & cover letter, view application status
   - Recruiter features: Post new openings, register companies, inspect applicants, change status (Accepted/Rejected)
   - Admin features: Real-time system stats, skill taxonomy management

---

## 👥 Pre-Configured Test Accounts

| Username | Password | Role | Description |
|---|---|---|---|
| `candidate1` | `password123` | `candidate` | Job seeker — can browse & apply to jobs |
| `recruiter1` | `password123` | `recruiter` | Employer — can post jobs & manage applicants |
| `admin1` | `password123` | `admin` | Administrator — can view stats & manage skills |

*(New users can also self-register via the "Register" button and will automatically be assigned the `candidate` role).*

---

## ⚙️ Quickstart Guide

### Step 1: Start MySQL and Keycloak with Docker

From the root directory:
```bash
docker compose up -d
```
This automatically starts:
- **MySQL 8** on port `3306` (database `job_portal`)
- **Keycloak 25** on port `8180` with auto-import of the pre-configured realm: `keycloak/job-portal-realm.json`

Verify Keycloak is running by opening: [http://localhost:8180/admin](http://localhost:8180/admin) (admin / admin).

### Step 2: Start the Spring Boot Backend

From the `backend` directory:
```bash
cd backend
mvn spring-boot:run
# Or on Windows PowerShell using the maven wrapper:
.\mvnw.cmd spring-boot:run
```
The backend starts on port `8080`.

### Step 3: Start the React Frontend

From the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser!

---

## 🔒 Security Best Practices Implemented

- **PKCE Flow**: Frontend uses Authorization Code flow with PKCE, preventing authorization code interception attacks.
- **Strict Identity Derivation**: User `keycloakId` is extracted strictly from the cryptographic JWT `sub` claim on the server.
- **Automated Token Refresh**: The Axios interceptor checks token expiry (`updateToken(30)`) before every API request to prevent token expiration during active sessions.
- **Zero-Trust Client IDs**: Recruiter and Candidate identities are resolved directly on the server to prevent IDOR vulnerabilities.
