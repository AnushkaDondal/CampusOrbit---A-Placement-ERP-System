# PlaceChain — Complete Project Overview

> A blockchain-backed placement management ERP for colleges, built with integrity verification, AI shortlisting, NFT credentials, and on-chain dispute governance.

---

## Table of Contents

1. [What Is PlaceChain?](#1-what-is-placechain)
2. [Tech Stack](#2-tech-stack)
3. [Architecture Overview](#3-architecture-overview)
4. [Directory Structure](#4-directory-structure)
5. [Authentication & Roles](#5-authentication--roles)
6. [Core Features](#6-core-features)
7. [Data Models (Database)](#7-data-models-database)
8. [API Routes](#8-api-routes)
9. [Frontend: Pages & Components](#9-frontend-pages--components)
10. [State Management (Zustand Stores)](#10-state-management-zustand-stores)
11. [Integrity System (How Records Are Protected)](#11-integrity-system-how-records-are-protected)
12. [Blockchain Integration (ChainCraft)](#12-blockchain-integration-chaincraft)
13. [AI Shortlisting (Gemini)](#13-ai-shortlisting-gemini)
14. [Application Lifecycle](#14-application-lifecycle)
15. [Drive Lifecycle](#15-drive-lifecycle)
16. [Dispute Resolution](#16-dispute-resolution)
17. [NFT Credentials](#17-nft-credentials)
18. [Security Measures](#18-security-measures)
19. [Environment Variables](#19-environment-variables)
20. [Key File Reference](#20-key-file-reference)

---

## 1. What Is PlaceChain?

PlaceChain is a **decentralized placement ERP** for colleges. It digitizes and secures the entire campus recruitment lifecycle:

- TPOs (Training & Placement Officers) post placement drives, shortlist candidates, track interview rounds, and finalize offers.
- Students browse drives, apply, track their status, raise disputes, and receive tamper-proof NFT credentials when placed.
- Companies interact with the college to post drives and view AI-ranked shortlists.
- All critical records (applications, round updates, offers) are **cryptographically hashed, signed, and anchored on a blockchain** so they cannot be altered retroactively.

The project is structured as a monorepo:

```
placechain/
├── client/      # React 18 SPA
└── server/      # Express 5 REST API
```

---

## 2. Tech Stack

### Frontend
| Tool | Version | Purpose |
|------|---------|---------|
| React | 19.2 | UI framework |
| Vite | 7.3 | Build tool + dev server |
| Tailwind CSS | 4.2 | Styling (utility-first, `@theme` tokens) |
| React Router | 7 | Client-side routing |
| Zustand | 5.0 | Global state management |
| Axios | 1.13 | HTTP client with JWT interceptor |
| React Hook Form | 7.71 | Form state + validation |
| Zod | 4.3 | Schema validation (client-side) |
| Framer Motion | 12.34 | Animations |
| Recharts | 3.7 | Analytics charts |
| TanStack Table | 8.21 | Data tables with sorting + pagination |
| Lucide React | 0.576 | Icon library |
| React Hot Toast | 2.6 | Notifications |
| QRCode React | 4.2 | QR codes for credentials |

### Backend
| Tool | Version | Purpose |
|------|---------|---------|
| Express | 5.2 | HTTP server + routing |
| MongoDB | 9.2 | Primary database |
| Mongoose | 9.2 | ODM (Object-Document Mapper) |
| bcryptjs | 3.0 | Password hashing (salt 12) |
| jsonwebtoken | 9.0 | Access + refresh tokens |
| Zod | 4.3 | Environment + request validation |
| Google GenAI | 1.43 | Gemini 2.5-Flash for AI ranking |
| Helmet | 8.1 | HTTP security headers |
| Express Rate Limit | 8.2 | Rate limiting |
| Multer | 2.1 | File upload handling |
| Morgan | — | HTTP request logging |

### External Services
| Service | Purpose |
|---------|---------|
| ChainCraft API | Hashing, signing, Merkle trees, blockchain anchoring, IPFS, NFT minting, governance |
| Google Gemini 2.5-Flash | AI candidate ranking |
| IPFS (via ChainCraft) | Decentralized file storage (resumes, audit logs, Merkle trees) |

---

## 3. Architecture Overview

```
Browser (React SPA)
       │  HTTP/JSON (JWT Bearer)
       ▼
Express 5 REST API (port 5001)
  ├── Middleware: auth.js → rbac.js → integrity.js
  ├── Controllers → Services → Models (Mongoose)
  ├── ChainCraft Service ──────────────────────► ChainCraft API
  │     ├── Hash & Sign
  │     ├── Merkle Tree
  │     ├── On-chain Anchoring
  │     ├── IPFS Upload
  │     ├── NFT Minting
  │     └── Governance Voting
  ├── AI Service ──────────────────────────────► Google Gemini API
  └── MongoDB ◄────────────────────────────────── All CRUD operations
```

**Key principle:** Every mutation that matters (application status change, round update, offer) triggers a post-response **integrity middleware** that:
1. Re-serializes the record (deterministic JSON)
2. Hashes it via ChainCraft
3. Signs it with the TPO wallet
4. Stores the hash + signature in the record's `integrityChain` array

This builds a tamper-evident chain on every record before it ever reaches the blockchain anchor.

---

## 4. Directory Structure

### Client (`client/src/`)

```
client/src/
├── main.jsx                   # Entry: React 19 StrictMode + BrowserRouter
├── App.jsx                    # Route tree + PrivateRoute/RoleRoute guards
├── index.css                  # Tailwind v4 @theme tokens (colors, fonts)
│
├── layouts/
│   ├── AuthLayout.jsx         # Split-screen: indigo brand left + white form right
│   ├── DashboardLayout.jsx    # Sidebar + TopBar + animated page content
│   └── PublicLayout.jsx       # Minimal layout for public verification pages
│
├── pages/
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── student/
│   │   ├── Dashboard.jsx
│   │   ├── Drives.jsx
│   │   ├── DriveDetail.jsx
│   │   ├── MyApplications.jsx
│   │   ├── ApplicationDetail.jsx
│   │   ├── MyCredentials.jsx
│   │   ├── Profile.jsx
│   │   └── RaiseDispute.jsx
│   ├── tpo/
│   │   ├── Dashboard.jsx
│   │   ├── Students.jsx
│   │   ├── StudentDetail.jsx
│   │   ├── Drives.jsx
│   │   ├── CreateDrive.jsx
│   │   ├── DriveDetail.jsx
│   │   ├── Analytics.jsx
│   │   ├── IntegrityDashboard.jsx
│   │   ├── Disputes.jsx
│   │   ├── DisputeDetail.jsx
│   │   ├── AuditLog.jsx
│   │   ├── Shortlisting.jsx
│   │   ├── RoundManagement.jsx
│   │   └── SelectionPanel.jsx
│   ├── company/
│   │   ├── Dashboard.jsx
│   │   ├── Drives.jsx
│   │   ├── DriveApplicants.jsx
│   │   ├── AiShortlists.jsx
│   │   └── Profile.jsx
│   ├── admin/
│   │   ├── CollegeSettings.jsx
│   │   ├── UserManagement.jsx
│   │   └── SystemHealth.jsx
│   └── public/
│       ├── VerifyCredential.jsx
│       └── VerifyRecord.jsx
│
├── components/
│   ├── shared/
│   │   ├── Sidebar.jsx        # Role-aware nav (different links per role)
│   │   ├── TopBar.jsx         # Header with user avatar + logout
│   │   └── AuditTrail.jsx     # Timeline view of record changes
│   ├── ui/
│   │   ├── GlassCard.jsx      # White card with border + shadow
│   │   ├── NeonButton.jsx     # Solid indigo/secondary/danger button
│   │   ├── StatusBadge.jsx    # Light-bg chips (green/red/amber/indigo)
│   │   ├── IntegrityBadge.jsx # VERIFIED/TAMPERED/PENDING badge with animation
│   │   ├── DataTable.jsx      # TanStack Table with sort + pagination
│   │   ├── Modal.jsx          # Backdrop + centered dialog
│   │   ├── HashDisplay.jsx    # Truncated hash with copy-to-clipboard
│   │   ├── ChainTxLink.jsx    # Blockchain explorer link
│   │   ├── Skeleton.jsx       # Loading placeholder
│   │   ├── VerificationWidget.jsx  # 4-step integrity verification UI
│   │   ├── DateRangeFilter.jsx     # Date picker filter
│   │   └── Timeline.jsx       # Event timeline
│   └── charts/
│       ├── PlacementOverview.jsx      # Offers vs rejections (Recharts)
│       ├── BranchWiseChart.jsx        # Branch placement distribution
│       └── IntegrityHealthChart.jsx   # Anchoring timeline health
│
├── stores/                    # Zustand global state
│   ├── authStore.js
│   ├── driveStore.js
│   ├── applicationStore.js
│   ├── integrityStore.js
│   ├── companyStore.js
│   └── aiStore.js
│
├── hooks/
│   ├── useAuth.js
│   ├── useDrives.js
│   ├── useIntegrity.js
│   └── useVerification.js
│
├── services/
│   └── api.js                 # Axios instance: baseURL /api + JWT interceptor + 401 refresh
│
└── utils/
    └── exportCsv.js           # CSV download utility
```

### Server (`server/src/`)

```
server/src/
├── server.js                  # Express setup: middleware stack + route mounting
├── config/
│   ├── env.js                 # Zod schema validation for .env
│   ├── db.js                  # Mongoose connect with retry
│   └── chaincraft.js          # ChainCraft client init (base URL + API key)
├── models/
│   ├── User.js
│   ├── Drive.js
│   ├── Application.js
│   ├── College.js
│   ├── Dispute.js
│   ├── IntegrityAnchor.js
│   ├── AuditLog.js
│   └── AiShortlist.js
├── controllers/
│   ├── auth.controller.js
│   ├── drive.controller.js
│   ├── application.controller.js
│   ├── student.controller.js
│   ├── integrity.controller.js
│   ├── verification.controller.js
│   ├── ai.controller.js
│   ├── dispute.controller.js
│   ├── credential.controller.js
│   ├── admin.controller.js
│   ├── company.controller.js
│   └── analytics.controller.js
├── routes/
│   ├── auth.routes.js
│   ├── drive.routes.js
│   ├── application.routes.js
│   ├── student.routes.js
│   ├── integrity.routes.js
│   ├── verification.routes.js
│   ├── ai.routes.js
│   ├── dispute.routes.js
│   ├── credential.routes.js
│   ├── admin.routes.js
│   ├── company.routes.js
│   └── analytics.routes.js
├── middleware/
│   ├── auth.js                # JWT Bearer verification
│   ├── rbac.js                # Role-based access factory: rbac('tpo', 'admin')
│   ├── integrity.js           # Post-response: hash + sign + audit log
│   ├── errorHandler.js        # Global error handler (sends standard error shape)
│   └── rateLimiter.js         # Auth: 10req/15min; ChainCraft: 20req/min
├── services/
│   ├── chaincraft.service.js  # Thin wrapper over ChainCraft API
│   ├── integrity.service.js   # hashAndChain, anchorDrive, verifyRecord
│   ├── ai.service.js          # Gemini prompt builder + rankCandidates()
│   └── ipfs.service.js        # uploadResume(), uploadAuditLog()
└── utils/
    ├── canonicalize.js        # Deterministic JSON: sorted keys, no undefined
    ├── hashRecord.js          # canonicalize(record) → ChainCraft hash
    └── response.js            # success() / error() / paginated() helpers
```

---

## 5. Authentication & Roles

### Registration / Login Flow

```
POST /api/auth/register
  ├── Validate body (Zod)
  ├── Check email uniqueness
  ├── Hash password (bcryptjs, salt 12)
  ├── Create user in MongoDB
  ├── Generate blockchain wallet (ChainCraft) → walletAddress stored
  └── Return: { user, accessToken, refreshToken }
      └── mnemonic returned ONCE here (not stored server-side)

POST /api/auth/login
  ├── Find user by email
  ├── bcryptjs.compare()
  ├── Sign JWT (access: 15m, refresh: 7d)
  └── Return: { user, accessToken, refreshToken }

POST /api/auth/refresh
  └── Verify refreshToken → new accessToken

GET /api/auth/me
  └── Requires auth middleware → return current user profile
```

### JWT Payload
```json
{
  "id": "mongoObjectId",
  "role": "student | tpo | company | admin",
  "collegeId": "mongoObjectId"
}
```

### Roles & Capabilities

| Role | Can Do |
|------|--------|
| **student** | Browse drives, apply, track applications, view own credentials, raise disputes, update profile |
| **tpo** | Create/manage drives, shortlist/reject applicants, assign rounds, finalize selections, manage disputes, view audit logs, trigger anchoring |
| **company** | Post drives, view applicants for own drives, view AI shortlists |
| **admin** | College settings (CGPA thresholds, branches, encryption keys), user CRUD, system health dashboard |

### Auth Middleware Chain (per protected request)

```
Request → auth.js (verify JWT, attach req.user)
        → rbac.js (check req.user.role against allowed roles)
        → Controller
        → Response
        → integrity.js (post-response: hash + audit log if mutation)
```

---

## 6. Core Features

### 6.1 Placement Drive Management
- TPOs create drives with: company, eligible branches, min CGPA, max backlogs, CTC, role, registration window, drive date, interview rounds
- Drive status flows: `draft → open → in-progress → completed / cancelled`
- Students can apply when status is `open` and they meet eligibility
- On close: full integrity anchoring pipeline triggers automatically

### 6.2 Eligibility Checking
When a student applies:
- Current CGPA vs `drive.eligibility.minCgpa`
- Active backlogs vs `drive.eligibility.maxBacklogs`
- Branch vs `drive.eligibility.allowedBranches`
- A **snapshot** of the student's eligibility data is stored in the application (immutable proof of criteria at application time)

### 6.3 AI-Powered Shortlisting
- TPO or company triggers AI shortlist generation for a drive
- Gemini 2.5-Flash receives: drive requirements + all eligible applicant profiles
- Returns: ranked list with score (0–100), reasoning, missing skills
- Results stored in `AiShortlist` collection, viewable by TPO/company

### 6.4 Round Management
- Each drive has rounds (technical, HR, GD, etc.)
- TPO tracks each student's per-round status with signed remarks
- Round data is part of the application's `roundStatuses` array
- Each update triggers integrity re-hashing

### 6.5 Integrity Verification (Public)
- Anyone can verify a record at `/verify/record?id=...`
- 4-step verification pipeline (see Section 11)
- Returns: VERIFIED, TAMPERED, HASH_ONLY, or ERROR

### 6.6 NFT Credentials
- On selection: auto-mint ERC721 token to student wallet
- Metadata includes: student name, company, role, package, date, applicationHash
- Public verification at `/verify/credential?tokenId=...`

### 6.7 Dispute Governance
- Student raises dispute with evidence (hash mismatch proof)
- On-chain governance proposal created via ChainCraft
- TPO/admin votes for/against
- Resolution stored on-chain and in DB

### 6.8 Audit Logs
- Every mutation creates an `AuditLog` record with: action, entity, old hash, new hash, signature
- TPO can browse full audit trail filtered by date, entity type, action
- Logs uploaded to IPFS on drive anchor

### 6.9 Analytics
- Placement overview (offers vs rejections over time)
- Branch-wise placement rates
- Integrity health (anchoring frequency, tamper events)
- All powered by Recharts

---

## 7. Data Models (Database)

### 7.1 `User`
```
_id, email (unique), passwordHash
role: student | tpo | admin | company
collegeId → College
walletAddress (ChainCraft-generated)
name, phone

profile (student):
  branch, year, cgpa, yearWiseCgpa[]
  backlogs (active + historical)
  skills[], achievements[]
  resumeUrl (IPFS), resumeHash

companyProfile:
  companyName, industry, website, size

tpoProfile:
  college name, designation

integrityChain[]:
  hash, signature, signedBy, timestamp
```

### 7.2 `Drive`
```
_id, title, description
companyId → User (company)
collegeId → College
status: draft | open | in-progress | completed | cancelled

eligibility:
  minCgpa, maxBacklogs, allowedBranches[]

rounds[]:
  name, sequence, date, status: pending|active|completed

ctc, role, location, openings

timeline:
  registrationStart, registrationEnd, driveDate

anchor:
  merkleRoot, anchorTx, auditCID, anchoredAt, anchoredBy

integrityChain[]: { hash, signature, signedBy, timestamp }
```

### 7.3 `Application`
```
_id
studentId → User
driveId → Drive
collegeId → College

status: applied | eligible | ineligible | shortlisted |
        in-round | selected | rejected | verified

eligibilitySnapshot:
  cgpa, backlogs, branch, year (snapshot at apply time)

roundStatuses[]:
  roundId, roundName, status: pending|pass|fail|skip
  remarks, signedRemark, updatedAt

offer (if selected):
  role, ctc, joiningDate, nftTokenId, offeredAt

aiScore, aiReasoning

integrityChain[]: { hash, signature, signedBy, timestamp }
```

### 7.4 `College`
```
_id, name, code (unique)
address, website
chaincraftApiKey (AES-256-GCM encrypted)
nftCollectionId, nftContractAddress
governanceId (on-chain governance contract)
tpoWalletAddress

settings:
  defaultMinCgpa, defaultMaxBacklogs
  allowedBranches[], academicYear
```

### 7.5 `Dispute`
```
_id
studentId → User
applicationId → Application
driveId → Drive
collegeId → College

title, description, type
governanceProposalId (on-chain)

evidence:
  originalHash, currentHash
  merkleProofCID (IPFS), anchorTx

votes[]:
  voter → User, vote: for|against, reason, chainTx

status: open | voting | resolved | rejected
resolution: { text, resolvedBy, resolvedAt }
```

### 7.6 `IntegrityAnchor`
```
_id
collegeId → College
driveId → Drive

merkleRoot (root hash)
merkleTreeCID (IPFS CID of the full tree)
anchorTx (blockchain transaction hash)
auditLogCID (IPFS CID of audit log JSON)

anchoredAt, anchoredBy → User
recordCount
```

### 7.7 `AuditLog`
```
_id
collegeId → College
userId → User (actor)
entityId (objectId of changed record)
entityType: user | drive | application

action: created | updated
previousHash, newHash
signature (TPO wallet)
timestamp
```

### 7.8 `AiShortlist`
```
_id
driveId → Drive
generatedBy → User
generatedAt

candidates[]:
  studentId → User
  score (0–100)
  reasoning (text)
  missingSkills[]
  rank
```

---

## 8. API Routes

All routes are prefixed `/api`.

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | Public | Create account |
| POST | `/login` | Public | Get tokens |
| POST | `/refresh` | Public | Refresh access token |
| GET | `/me` | Auth | Current user profile |

### Drives (`/api/drives`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Auth | List drives (filtered by role) |
| POST | `/` | TPO/Admin | Create drive |
| GET | `/:id` | Auth | Get single drive |
| PATCH | `/:id` | TPO/Admin | Update drive |
| DELETE | `/:id` | TPO/Admin | Delete draft drive |
| POST | `/:id/publish` | TPO | Open drive for applications |
| POST | `/:id/close` | TPO | Close drive + trigger anchoring |
| GET | `/companies` | Auth | List companies for drive creation |

### Applications (`/api/applications`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Student | Apply to drive |
| GET | `/` | Auth | List applications (role-filtered) |
| GET | `/:id` | Auth | Single application detail |
| PATCH | `/:id/shortlist` | TPO | Mark shortlisted |
| PATCH | `/:id/reject` | TPO | Reject application |
| PATCH | `/:id/select` | TPO | Select + create offer + mint NFT |
| PATCH | `/:id/round/:roundId` | TPO | Update round status |

### Students (`/api/students`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | TPO/Admin | List students with filters |
| GET | `/:id` | TPO/Admin | Student profile |
| PATCH | `/profile` | Student | Update own profile |
| POST | `/resume` | Student | Upload resume (→ IPFS) |

### Integrity (`/api/integrity`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/anchor/:driveId` | TPO | Manually trigger anchoring |
| GET | `/anchors` | TPO | List all anchors |
| GET | `/audit-log` | TPO | Paginated audit log |

### Verification (`/api/verification`) — Public
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/record` | Public | 4-step record verification |
| GET | `/chain-proof` | Public | Get Merkle proof |
| GET | `/drive/:driveId` | Public | Drive integrity summary |

### AI (`/api/ai`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/filter/:driveId` | TPO/Company | Generate AI shortlist |
| GET | `/shortlists` | TPO/Company | List generated shortlists |

### Disputes (`/api/disputes`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Student | Raise dispute |
| GET | `/` | Auth | List disputes |
| GET | `/:id` | Auth | Single dispute |
| POST | `/:id/vote` | TPO/Admin | Cast vote |
| POST | `/:id/execute` | TPO/Admin | Execute resolution |

### Credentials (`/api/credentials`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Student | My NFT credentials |
| GET | `/verify/:tokenId` | Public | Verify a credential |

### Admin (`/api/admin`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET/PATCH | `/college` | Admin | College settings |
| GET | `/users` | Admin | List users |
| POST | `/users` | Admin | Create user |
| PATCH | `/users/:id` | Admin | Update user |
| DELETE | `/users/:id` | Admin | Delete user |
| GET | `/health` | Admin | System health (ChainCraft + DB) |

### Analytics (`/api/analytics`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/placement` | TPO/Admin | Placement overview |
| GET | `/branch` | TPO/Admin | Branch-wise stats |
| GET | `/integrity` | TPO/Admin | Integrity health |

---

## 9. Frontend: Pages & Components

### Route Structure
```
/login                     → AuthLayout → Login.jsx
/register                  → AuthLayout → Register.jsx

/student/dashboard         → DashboardLayout → student/Dashboard.jsx
/student/drives            → student/Drives.jsx
/student/drives/:id        → student/DriveDetail.jsx
/student/applications      → student/MyApplications.jsx
/student/applications/:id  → student/ApplicationDetail.jsx
/student/credentials       → student/MyCredentials.jsx
/student/profile           → student/Profile.jsx
/student/disputes/new      → student/RaiseDispute.jsx

/tpo/dashboard             → DashboardLayout → tpo/Dashboard.jsx
/tpo/students              → tpo/Students.jsx
/tpo/students/:id          → tpo/StudentDetail.jsx
/tpo/drives                → tpo/Drives.jsx
/tpo/drives/new            → tpo/CreateDrive.jsx
/tpo/drives/:id            → tpo/DriveDetail.jsx
/tpo/drives/:id/rounds     → tpo/RoundManagement.jsx
/tpo/drives/:id/select     → tpo/SelectionPanel.jsx
/tpo/shortlisting          → tpo/Shortlisting.jsx
/tpo/analytics             → tpo/Analytics.jsx
/tpo/integrity             → tpo/IntegrityDashboard.jsx
/tpo/disputes              → tpo/Disputes.jsx
/tpo/disputes/:id          → tpo/DisputeDetail.jsx
/tpo/audit                 → tpo/AuditLog.jsx

/company/dashboard         → DashboardLayout → company/Dashboard.jsx
/company/drives            → company/Drives.jsx
/company/drives/:id        → company/DriveApplicants.jsx
/company/ai-shortlists     → company/AiShortlists.jsx
/company/profile           → company/Profile.jsx

/admin/college             → DashboardLayout → admin/CollegeSettings.jsx
/admin/users               → admin/UserManagement.jsx
/admin/health              → admin/SystemHealth.jsx

/verify/credential         → PublicLayout → public/VerifyCredential.jsx
/verify/record             → PublicLayout → public/VerifyRecord.jsx
```

### Layouts

**AuthLayout** (`layouts/AuthLayout.jsx`)
- Split-screen: left = indigo brand panel (`bg-indigo-600`) with logo, tagline, feature list
- Right = white form area
- No sidebar, no auth header

**DashboardLayout** (`layouts/DashboardLayout.jsx`)
- Left: `Sidebar` (fixed, 240px)
- Top: `TopBar` (user info + logout)
- Main: `<Outlet />` wrapped in Framer Motion `AnimatePresence` for page transitions

**PublicLayout** (`layouts/PublicLayout.jsx`)
- Minimal header + centered content
- No auth required

### UI Component Library (`components/ui/`)

| Component | Description |
|-----------|-------------|
| `GlassCard` | White card: `bg-white border border-gray-200 rounded-xl shadow-sm` |
| `NeonButton` | Variants: primary (indigo-600), secondary (gray-100), danger (red-600) |
| `StatusBadge` | Light-bg chips: green=selected/verified, red=rejected/tampered, amber=pending, indigo=shortlisted |
| `IntegrityBadge` | Animated: VERIFIED (green lock), TAMPERED (red shake), PENDING (amber pulse), ANCHORED (chain icon) |
| `DataTable` | TanStack Table v8: column defs, sorting, pagination, uppercase headers |
| `Modal` | `fixed inset-0 bg-black/40` backdrop + `bg-white rounded-2xl shadow-xl` centered card |
| `HashDisplay` | Shows `abc123...xyz` with copy-to-clipboard button |
| `ChainTxLink` | Renders blockchain explorer link with icon |
| `Skeleton` | Gray animated placeholders during loading |
| `VerificationWidget` | 4-step progress: Hash Check → Merkle → Chain → Signature |
| `Timeline` | Chronological event list with icons |

### Theme System (`index.css`)

```css
@theme {
  --color-primary: #6366f1;       /* indigo-500 */
  --color-primary-dark: #4f46e5;  /* indigo-600 */
  --color-background: #f8f9fa;    /* light gray page bg */
  --color-surface: #ffffff;       /* card/panel bg */
  --color-border: #e5e7eb;        /* gray-200 borders */
  --color-text: #111827;          /* gray-900 body text */
  --color-text-muted: #6b7280;    /* gray-500 labels */
  --color-success: #059669;       /* emerald-600 */
  --color-danger: #dc2626;        /* red-600 */
  --color-warning: #d97706;       /* amber-600 */
}
```

---

## 10. State Management (Zustand Stores)

### `authStore.js`
```javascript
state: { user, accessToken, refreshToken, loading }
actions:
  login(email, password)      → POST /auth/login → set tokens
  register(data)              → POST /auth/register → set tokens
  logout()                    → clear state
  getMe()                     → GET /auth/me → set user
  refreshTokens()             → POST /auth/refresh → set new accessToken
```

### `driveStore.js`
```javascript
state: { drives[], currentDrive, loading, filters }
actions:
  fetchDrives(filters)        → GET /drives
  fetchDrive(id)              → GET /drives/:id
  createDrive(data)           → POST /drives
  updateDrive(id, data)       → PATCH /drives/:id
  publishDrive(id)            → POST /drives/:id/publish
  closeDrive(id)              → POST /drives/:id/close
```

### `applicationStore.js`
```javascript
state: { applications[], currentApplication, loading }
actions:
  fetchMyApplications()       → GET /applications
  fetchApplication(id)        → GET /applications/:id
  apply(driveId)              → POST /applications
  shortlist(id)               → PATCH /applications/:id/shortlist
  reject(id)                  → PATCH /applications/:id/reject
  select(id, offerData)       → PATCH /applications/:id/select
  updateRound(id, roundId, data) → PATCH /applications/:id/round/:roundId
```

### `integrityStore.js`
```javascript
state: { anchors[], verificationResult, loading }
actions:
  verifyRecord(entityId, type) → GET /verification/record
  fetchAnchors()               → GET /integrity/anchors
  anchorDrive(driveId)         → POST /integrity/anchor/:driveId
```

### `aiStore.js`
```javascript
state: { shortlists[], currentShortlist, loading }
actions:
  generateShortlist(driveId, criteria) → POST /ai/filter/:driveId
  fetchShortlists()                    → GET /ai/shortlists
```

### `companyStore.js`
```javascript
state: { profile, drives[], applicants[] }
actions:
  fetchProfile()
  updateProfile(data)
  fetchApplicants(driveId)
```

---

## 11. Integrity System (How Records Are Protected)

This is the core innovation of PlaceChain. Every important record is protected by a multi-layer cryptographic chain.

### Layer 1: Per-Record Hashing (immediate)

Every time a record changes (application status, round update, offer), the **integrity middleware** (`middleware/integrity.js`) runs after the response is sent:

```
1. Canonicalize the record
   └─ Sort keys, strip undefined → deterministic JSON string
        (utils/canonicalize.js)

2. Hash the canonical JSON
   └─ POST /hash to ChainCraft API
        (services/chaincraft.service.js)

3. Sign the hash
   └─ TPO wallet signs the hash
        (ChainCraft signing endpoint)

4. Append to integrityChain[]
   └─ { hash, signature, signedBy: tpoWalletAddress, timestamp }

5. Create AuditLog entry
   └─ { action, entityType, previousHash, newHash, signature }
```

Result: Every record has a full chain of signed hashes — like git history but cryptographically signed.

### Layer 2: Merkle Tree Anchoring (on drive close)

When a drive closes (or is manually anchored), the **integrity service** runs a full pipeline:

```
Step 1: Collect all hashes
  └─ drive.integrityChain[last].hash
  └─ application.integrityChain[last].hash (for each application)

Step 2: Build Merkle tree
  └─ POST to ChainCraft /merkle/create
  └─ Returns: merkleRoot + tree structure

Step 3: Upload Merkle tree to IPFS
  └─ POST to ChainCraft /ipfs/upload
  └─ Returns: merkleTreeCID

Step 4: Anchor root on blockchain
  └─ POST to ChainCraft /anchor (oracle/timestamp endpoint)
  └─ Returns: anchorTx (blockchain transaction hash)

Step 5: Upload audit log to IPFS
  └─ Build JSON of all AuditLog entries for this drive
  └─ POST to ChainCraft /ipfs/upload
  └─ Returns: auditLogCID

Step 6: Create IntegrityAnchor record
  └─ { merkleRoot, merkleTreeCID, anchorTx, auditLogCID, anchoredAt }

Step 7: Update Drive.anchor field
  └─ { merkleRoot, anchorTx, auditCID, anchoredAt }
```

### Layer 3: 4-Step Verification (public)

Anyone can verify a record via `GET /api/verification/record?id=X&type=application`:

```
Step 1: Hash Verification
  └─ Fetch current record from DB
  └─ Canonicalize + re-hash
  └─ Compare with stored integrityChain[last].hash
  └─ FAIL → return TAMPERED

Step 2: Merkle Verification (if anchored)
  └─ Fetch Merkle tree from IPFS (via merkleTreeCID)
  └─ Verify hash is in Merkle tree leaves
  └─ Recompute root from proof path
  └─ Compare with stored merkleRoot
  └─ FAIL → return TAMPERED

Step 3: Chain Verification (if anchored)
  └─ Fetch blockchain transaction (via anchorTx)
  └─ Verify merkleRoot is in transaction data
  └─ FAIL → return TAMPERED

Step 4: Signature Verification
  └─ Extract last integrityChain entry
  └─ Verify signature using TPO wallet address
  └─ FAIL → return SIGNATURE_INVALID

All pass → return VERIFIED
Not anchored but hash OK → return HASH_ONLY
```

### Verification Response Statuses
| Status | Meaning |
|--------|---------|
| `VERIFIED` | All 4 steps pass |
| `TAMPERED` | Hash mismatch detected |
| `HASH_ONLY` | Hash valid, not yet anchored to chain |
| `SIGNATURE_INVALID` | Signature check failed |
| `ERROR` | Verification process failed |

---

## 12. Blockchain Integration (ChainCraft)

ChainCraft is a blockchain-abstraction API used for all Web3 operations. PlaceChain never deals with raw blockchain code.

### Operations Used

| Operation | ChainCraft Endpoint | Used For |
|-----------|---------------------|---------|
| Wallet creation | `POST /wallet/create` | New user registration |
| Hashing | `POST /hash` | Record integrity |
| Signing | `POST /sign` | TPO signatures |
| Merkle tree | `POST /merkle/create` | Drive anchoring |
| Anchoring | `POST /anchor` | On-chain timestamp |
| IPFS upload | `POST /ipfs/upload` | Audit logs, Merkle trees, resumes |
| IPFS fetch | `GET /ipfs/:cid` | Verification |
| TX verification | `GET /tx/:hash` | Chain proof |
| NFT mint | `POST /nft/mint` | Placement credentials |
| NFT verify | `GET /nft/:tokenId` | Credential verification |
| Governance propose | `POST /governance/propose` | Dispute creation |
| Governance vote | `POST /governance/vote` | Dispute voting |
| Governance execute | `POST /governance/execute` | Dispute resolution |

### ChainCraft Client (`services/chaincraft.service.js`)
- Initialized with `CHAINCRAFT_BASE_URL` + `CHAINCRAFT_API_KEY` from env
- All methods are async wrappers over Axios calls
- Per-college API keys stored AES-256-GCM encrypted in `College.chaincraftApiKey`
- Rate limit: 20 requests/minute

---

## 13. AI Shortlisting (Gemini)

### How It Works

1. TPO/Company triggers `POST /api/ai/filter/:driveId`
2. `ai.controller.js` fetches:
   - Drive requirements (role, CTC, required skills, eligibility)
   - All eligible applicant profiles (CGPA, skills, achievements, branch)
3. `ai.service.js` builds a structured prompt for Gemini 2.5-Flash
4. Gemini returns a JSON ranking with score + reasoning per candidate
5. Result stored in `AiShortlist` collection
6. Available to TPO via `GET /api/ai/shortlists`

### Scoring Weights (prompt-guided)
| Factor | Weight |
|--------|--------|
| Skills match | 40% |
| CGPA vs threshold | 20% |
| Branch relevance | 15% |
| Achievements | 25% |

### Response Shape (per candidate)
```json
{
  "studentId": "...",
  "rank": 1,
  "score": 87,
  "reasoning": "Strong skills in React and Node.js, CGPA 8.9 well above threshold...",
  "missingSkills": ["Docker", "AWS"]
}
```

---

## 14. Application Lifecycle

```
Student applies
      │
      ▼
Eligibility check
  ├─ PASS → status: eligible
  └─ FAIL → status: ineligible (still stored for record)
      │
      ▼ (TPO action)
status: shortlisted
      │
      ▼ (Drive goes in-progress, rounds begin)
status: in-round
  └─ roundStatuses[] updated per round (pass/fail/skip)
      │
      ├─ SELECTED → status: selected
      │     └─ Offer created (role, CTC, joining date)
      │     └─ NFT minted to student wallet (if college configured)
      │
      └─ REJECTED → status: rejected

Every status change:
  └─ Integrity middleware fires → new hash + signature → AuditLog entry
```

---

## 15. Drive Lifecycle

```
TPO creates drive → status: draft
      │
      ▼ (TPO publishes)
status: open → Students can apply
      │
      ▼ (Drive date begins)
status: in-progress → Rounds happening
      │
      ▼ (TPO closes)
status: completed
  └─ TRIGGERS: Full anchoring pipeline
      ├─ Merkle tree built from all hashes
      ├─ Root anchored on blockchain
      ├─ Audit log uploaded to IPFS
      └─ IntegrityAnchor record created
```

---

## 16. Dispute Resolution

For cases where a student believes their record was tampered:

```
1. Student raises dispute
   └─ POST /api/disputes
   └─ Provides: title, description, type, evidence
   └─ System computes: originalHash vs currentHash

2. On-chain proposal created
   └─ ChainCraft: POST /governance/propose
   └─ governanceProposalId stored in Dispute

3. TPO/Admin votes
   └─ POST /api/disputes/:id/vote
   └─ ChainCraft: POST /governance/vote (for/against + reason)

4. Resolution executed
   └─ POST /api/disputes/:id/execute
   └─ ChainCraft: POST /governance/execute
   └─ Resolution text stored in Dispute.resolution
   └─ Status → resolved | rejected
```

---

## 17. NFT Credentials

When a student is selected for placement, a tamper-proof NFT credential is minted:

**Minting (auto on selection):**
```javascript
// metadata stored on IPFS
{
  studentName: "...",
  company: "...",
  role: "...",
  ctc: "...",
  joiningDate: "...",
  applicationHash: "...",  // links to verified application record
  collegeId: "...",
  mintedAt: "..."
}
```

**Public Verification (`/verify/credential?tokenId=X`):**
1. Fetch token metadata from ChainCraft `GET /nft/:tokenId`
2. Verify ownership matches student wallet
3. Optionally cross-check `applicationHash` via verification pipeline
4. Display: VALID CREDENTIAL or INVALID

---

## 18. Security Measures

| Measure | Implementation |
|---------|---------------|
| Password hashing | bcryptjs, salt rounds: 12 |
| Access tokens | JWT, expires: 15 minutes |
| Refresh tokens | JWT, expires: 7 days |
| Role enforcement | `rbac()` middleware factory on every route |
| Rate limiting | Auth: 10 req/15min; ChainCraft: 20 req/min |
| Security headers | Helmet (CSP, HSTS, X-Frame-Options, etc.) |
| Request logging | Morgan (dev mode) |
| CORS | Configured for client origin only |
| Secrets in DB | College ChainCraft API keys encrypted (AES-256-GCM) |
| Input validation | Zod schemas on all routes |
| SQL injection | N/A (MongoDB) — NoSQL injection prevented by Mongoose |
| XSS | React's built-in escaping + Helmet CSP |
| Tamper detection | 4-step cryptographic verification pipeline |
| Audit trail | Immutable AuditLog per mutation |
| Blockchain anchoring | On-chain Merkle root = tamper-evident timestamp |

---

## 19. Environment Variables

All variables are validated at startup via Zod (`server/src/config/env.js`). Server won't start if any required variable is missing or malformed.

```env
# Server
NODE_ENV=development
PORT=5001

# Database
MONGODB_URI=mongodb://localhost:27017/placechain

# JWT
JWT_SECRET=min32charsecretkey...
JWT_REFRESH_SECRET=min32chardifferentkey...
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Blockchain (required)
CHAINCRAFT_BASE_URL=https://api.chaincraft.io
CHAINCRAFT_API_KEY=cc_live_xxx...

# Encryption (for storing per-college keys)
ENCRYPTION_KEY=min32charencryptionkey...

# AI (optional — disables AI shortlisting if missing)
GEMINI_API_KEY=AIza...
```

---

## 20. Key File Reference

### Critical Server Files
| File | Purpose |
|------|---------|
| [server/src/server.js](../server/src/server.js) | Express setup, middleware stack, route mounting |
| [server/src/config/env.js](../server/src/config/env.js) | Zod validation of all env vars |
| [server/src/config/db.js](../server/src/config/db.js) | MongoDB connection with retry |
| [server/src/middleware/auth.js](../server/src/middleware/auth.js) | JWT extraction + verification |
| [server/src/middleware/rbac.js](../server/src/middleware/rbac.js) | Role-based access control |
| [server/src/middleware/integrity.js](../server/src/middleware/integrity.js) | Post-response hash + audit |
| [server/src/services/chaincraft.service.js](../server/src/services/chaincraft.service.js) | All blockchain operations |
| [server/src/services/integrity.service.js](../server/src/services/integrity.service.js) | hashAndChain, anchorDrive, verifyRecord |
| [server/src/services/ai.service.js](../server/src/services/ai.service.js) | Gemini integration |
| [server/src/utils/canonicalize.js](../server/src/utils/canonicalize.js) | Deterministic JSON for hashing |
| [server/src/models/User.js](../server/src/models/User.js) | User schema |
| [server/src/models/Drive.js](../server/src/models/Drive.js) | Drive schema |
| [server/src/models/Application.js](../server/src/models/Application.js) | Application schema |

### Critical Client Files
| File | Purpose |
|------|---------|
| [client/src/App.jsx](../client/src/App.jsx) | Route tree + auth guards |
| [client/src/index.css](../client/src/index.css) | Tailwind v4 theme tokens |
| [client/src/services/api.js](../client/src/services/api.js) | Axios with JWT interceptor + refresh |
| [client/src/stores/authStore.js](../client/src/stores/authStore.js) | Auth state (user, tokens) |
| [client/src/layouts/DashboardLayout.jsx](../client/src/layouts/DashboardLayout.jsx) | Main app shell |
| [client/src/components/shared/Sidebar.jsx](../client/src/components/shared/Sidebar.jsx) | Role-based navigation |
| [client/src/components/ui/IntegrityBadge.jsx](../client/src/components/ui/IntegrityBadge.jsx) | Verification status display |
| [client/src/components/ui/DataTable.jsx](../client/src/components/ui/DataTable.jsx) | TanStack Table wrapper |

---

*Generated: 2026-03-05 | PlaceChain v2*
