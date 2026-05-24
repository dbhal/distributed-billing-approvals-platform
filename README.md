# LedgerFlow - Distributed Billing and Approvals Platform

A full-stack enterprise expense management system with multi-tier approval workflows, AI-powered anomaly detection, role-based access control, and real-time analytics dashboards.

Built with **React 18**, **Spring Boot 3.2**, **PostgreSQL 15**, **Redis 7**, and **Docker**.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Application Walkthrough](#application-walkthrough)
  - [1. Authentication](#1-authentication)
  - [2. Employee Workflow](#2-employee-workflow)
  - [3. Manager Approval Workflow](#3-manager-approval-workflow)
  - [4. Admin Panel & Analytics](#4-admin-panel--analytics)
  - [5. Reimbursement Processing](#5-reimbursement-processing)
- [DevOps & Deployment](#devops--deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [Quick Start](#quick-start)
- [Design Decisions](#design-decisions)
- [License](#license)

---

## Architecture Overview

LedgerFlow follows a microservices-ready architecture with four containerized services communicating over Docker's internal network.

![System Architecture](screenshots/21_Architecture_Diagram.png)

| Component | Role | Port |
|-----------|------|------|
| **React Frontend** | Single-page application served via Nginx | `:3000` |
| **Spring Boot Backend** | REST API with JWT authentication and async workers | `:8080` |
| **PostgreSQL 15** | Persistent storage for users, expenses, approvals, reimbursements | `:5432` |
| **Redis 7** | In-memory cache for dashboard statistics (5-minute TTL) | `:6379` |

**Data flow:** The React frontend communicates with the Spring Boot backend via REST API calls authenticated with JWT Bearer tokens. The backend uses JDBC to interact with PostgreSQL for persistent storage and connects to Redis for caching frequently-accessed dashboard statistics.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18, React Router 6, Recharts, Tailwind CSS | SPA with responsive UI and data visualization |
| **Backend** | Spring Boot 3.2, Spring Security, Spring Data JPA | REST API, business logic, security |
| **Database** | PostgreSQL 15 | Relational data storage |
| **Caching** | Redis 7 | Dashboard stats caching with 5-min TTL |
| **Authentication** | JWT (jjwt 0.12.5), BCrypt | Stateless token-based auth |
| **AI Integration** | OpenAI API (GPT-4) | Anomaly detection on expense submissions |
| **DevOps** | Docker, Docker Compose | Containerized deployment |
| **CI/CD** | GitHub Actions | Automated build, test, and Docker validation |
| **Testing** | JUnit 5, H2 in-memory DB | Backend unit and integration tests |

---

## Key Features

### 1. Multi-Tier Approval Workflow
- **Tier 1 (Manager)**: All expenses require manager-level approval
- **Tier 2 (Finance)**: Expenses exceeding $500 require additional finance/admin approval
- Automatic status progression through the approval chain
- Each approval recorded with decision, comment, and timestamp for full audit trail

### 2. AI-Powered Anomaly Detection
- Asynchronous OpenAI API integration analyzes expense patterns on submission
- Flags irregular submissions with calculated risk scores
- Fallback heuristic engine automatically flags expenses exceeding $2,000 when the API is unavailable
- Non-blocking analysis using Spring's `@Async` workers

### 3. Role-Based Access Control (RBAC)
| Role | Permissions |
|------|------------|
| **EMPLOYEE** | Submit expenses, view own expense history and status |
| **MANAGER** | Approve/reject expenses (Tier 1), view team's pending approvals |
| **FINANCE** | Approve/reject expenses (Tier 2), process reimbursements |
| **ADMIN** | Full system access — user management, all expenses, system-wide analytics |

### 4. Real-Time Dashboard Analytics
- Summary statistics cards (Total Expenses, Pending Count, Approved Amount, Flagged Count)
- Category-wise spending breakdown using Bar Charts
- Status distribution visualization using Pie Charts
- Redis-cached stats with 5-minute TTL to reduce database load

### 5. Reimbursement Processing
- Finance team processes approved expenses for reimbursement
- Tracks reimbursement method (bank transfer, check, etc.) and status
- Complete audit trail from submission to reimbursement

---

## Project Structure

![Project Structure](screenshots/20_Project_Structure.png)

```
LedgerFlow/
├── backend/
│   ├── src/main/java/com/ledgerflow/
│   │   ├── LedgerFlowApplication.java    # Spring Boot entry point
│   │   ├── config/                        # Security, CORS, Redis configuration
│   │   │   ├── SecurityConfig.java        # JWT filter chain, role-based URL access
│   │   │   ├── CorsConfig.java            # Cross-origin configuration
│   │   │   └── RedisConfig.java           # Redis template and cache setup
│   │   ├── controller/                    # 6 REST controllers
│   │   │   ├── AuthController.java        # Login and registration endpoints
│   │   │   ├── ExpenseController.java     # Expense CRUD operations
│   │   │   ├── ApprovalController.java    # Approval workflow endpoints
│   │   │   ├── ReimbursementController.java
│   │   │   ├── DashboardController.java   # Analytics data endpoints
│   │   │   └── AdminController.java       # Admin-only system endpoints
│   │   ├── dto/                           # Request/Response data transfer objects
│   │   ├── exception/                     # Global error handling
│   │   ├── model/                         # JPA entities and enums
│   │   │   ├── User.java                  # User entity with role
│   │   │   ├── Expense.java               # Core expense entity
│   │   │   ├── Approval.java              # Approval decision records
│   │   │   ├── Reimbursement.java         # Reimbursement tracking
│   │   │   ├── AnomalyFlag.java           # AI anomaly detection results
│   │   │   └── enums/                     # UserRole, ExpenseStatus, etc.
│   │   ├── repository/                    # Spring Data JPA repositories
│   │   ├── security/                      # JWT token provider and auth filter
│   │   │   ├── JwtTokenProvider.java      # Token generation and validation
│   │   │   └── JwtAuthFilter.java         # Request interception and authentication
│   │   └── service/                       # 6 business logic services
│   │       ├── AuthService.java           # Registration, login, password hashing
│   │       ├── ExpenseService.java        # Expense submission and retrieval
│   │       ├── ApprovalService.java       # Multi-tier approval logic
│   │       ├── ReimbursementService.java  # Reimbursement processing
│   │       ├── AnomalyDetectionService.java # AI + heuristic anomaly detection
│   │       └── DashboardService.java      # Cached statistics aggregation
│   ├── src/test/                          # JUnit 5 tests with H2
│   ├── Dockerfile                         # Multi-stage build (Maven → JRE)
│   └── pom.xml                            # Maven dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx                        # Root component with routing
│   │   ├── components/                    # Reusable UI components
│   │   │   ├── Navbar.jsx                 # Role-aware navigation bar
│   │   │   ├── ProtectedRoute.jsx         # Auth guard for routes
│   │   │   ├── StatusBadge.jsx            # Color-coded status indicators
│   │   │   └── StatsCard.jsx              # Dashboard metric cards
│   │   ├── context/
│   │   │   └── AuthContext.jsx            # JWT token and user state management
│   │   ├── pages/                         # 8 page components
│   │   │   ├── Login.jsx                  # Login form with demo credentials
│   │   │   ├── Register.jsx               # Registration form
│   │   │   ├── Dashboard.jsx              # Analytics dashboard with charts
│   │   │   ├── ExpenseList.jsx            # User's expense history
│   │   │   ├── ExpenseForm.jsx            # New expense submission form
│   │   │   ├── ExpenseDetail.jsx          # Expense details + approval history
│   │   │   ├── ApprovalQueue.jsx          # Pending approvals for managers
│   │   │   └── Reimbursements.jsx         # Reimbursement tracking
│   │   └── services/                      # Axios API layer
│   ├── nginx.conf                         # Reverse proxy configuration
│   ├── Dockerfile                         # Multi-stage build (Node → Nginx)
│   └── package.json
├── docker-compose.yml                     # 4-service orchestration
├── .github/workflows/ci.yml              # GitHub Actions CI/CD pipeline
├── .env.example                           # Environment variable template
└── screenshots/                           # Application screenshots
```

---

## Database Schema

```
users                    expenses                 approvals
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│ id (PK)          │     │ id (PK)          │     │ id (PK)          │
│ email (unique)   │     │ user_id (FK)     │────>│ expense_id (FK)  │
│ password (hash)  │<────│ title            │     │ tier             │
│ full_name        │     │ description      │     │ decision         │
│ role (enum)      │     │ amount           │     │ comment          │
│ department       │     │ category (enum)  │     │ decided_by (FK)  │
│ created_at       │     │ status (enum)    │     │ decided_at       │
└──────────────────┘     │ submitted_at     │     └──────────────────┘
                         │ updated_at       │
                         └──────────────────┘
                                │
                    ┌───────────┴───────────┐
                    ▼                       ▼
          ┌──────────────────┐    ┌──────────────────┐
          │ anomaly_flags    │    │ reimbursements   │
          ├──────────────────┤    ├──────────────────┤
          │ id (PK)          │    │ id (PK)          │
          │ expense_id (FK)  │    │ expense_id (FK)  │
          │ risk_score       │    │ amount           │
          │ reason           │    │ method (enum)    │
          │ resolved         │    │ status (enum)    │
          └──────────────────┘    │ processed_at     │
                                  └──────────────────┘
```

**Status Flow:**
```
PENDING → APPROVED → REIMBURSED
   │
   ├──→ REJECTED
   │
   └──→ FLAGGED (by anomaly detection)
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user account |
| `POST` | `/api/auth/login` | Authenticate and receive JWT token |

### Expenses
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/expenses` | Submit a new expense |
| `GET` | `/api/expenses/my` | List current user's expenses |
| `GET` | `/api/expenses/{id}` | Get expense details by ID |
| `GET` | `/api/expenses` | List all expenses (admin) |

### Approvals
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/approvals/pending` | List pending approvals for current role |
| `POST` | `/api/approvals/{expenseId}` | Approve or reject an expense |
| `GET` | `/api/approvals/{expenseId}/history` | Get approval timeline for an expense |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/stats` | Get dashboard statistics (cached) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/stats` | System-wide statistics |
| `GET` | `/api/admin/expenses` | All expenses across the system |
| `GET` | `/api/admin/users` | User management listing |

### Reimbursements
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/reimbursements/{expenseId}` | Process reimbursement for approved expense |
| `GET` | `/api/reimbursements` | List all reimbursements |

---

## Application Walkthrough

### 1. Authentication

LedgerFlow uses **stateless JWT authentication**. Users register with their name, email, password, and department. On login, the backend validates credentials (passwords are hashed with BCrypt), generates a JWT token containing the user's email and role, and returns it to the frontend. The frontend stores this token in localStorage and attaches it as a `Bearer` token on every subsequent API call.

#### Login Page
Users sign in with their email and password. Demo credentials are displayed for testing purposes.

![Login Page](screenshots/01_Login_Page.png)

#### Registration Page
New users register with their full name, email, password, and department. All new registrations default to the EMPLOYEE role.

![Register Page](screenshots/02_Register_Page.png)

---

### 2. Employee Workflow

Employees are the primary users of LedgerFlow. They submit expenses, track their status through the approval pipeline, and view their spending analytics.

#### Employee Dashboard
After logging in, employees see their personal dashboard with summary statistics, spending breakdown by category (bar chart), status distribution (pie chart), and a table of recent expenses.

![Employee Dashboard](screenshots/03_Employee_Dashboard.png)

#### Expense List
The "My Expenses" page shows all expenses submitted by the employee with their current status. Each status is color-coded: **PENDING** (yellow), **APPROVED** (green), **REJECTED** (red), **REIMBURSED** (purple).

![Employee Expense List](screenshots/04_Employee_Expense_List.png)

#### Creating a New Expense
Employees click "+ New Expense" to open the submission form with fields for Title, Description, Amount, and Category (TRAVEL, SOFTWARE, MEALS, EQUIPMENT).

![New Expense Form](screenshots/05_New_Expense_Form.png)

#### Filling the Expense Form
Here an employee submits a $2,450 expense for "AWS Cloud Infrastructure" under the SOFTWARE category. When submitted, the backend saves it with PENDING status and triggers the **AI anomaly detection service** asynchronously. Since this expense exceeds $2,000, the heuristic fallback engine flags it for review.

![Expense Form Filled](screenshots/06_Expense_Form_Filled.png)

#### Expense Submitted Successfully
After submission, the expense list updates immediately showing the new expense at the top with PENDING status. The employee can track its progress through the approval workflow from here.

![Expense Submitted](screenshots/07_Expense_Submitted_Success.png)

#### Expense Detail View
Clicking on any expense opens its detail page showing the full description, amount, category, submission date, and current status. The **Approval History** section shows the timeline of approval decisions made by managers and admins.

![Expense Detail](screenshots/08_Expense_Detail_View.png)

---

### 3. Manager Approval Workflow

Managers are responsible for Tier 1 approvals. They review employee-submitted expenses, add comments, and approve or reject them.

#### Manager Dashboard
When a manager logs in, they see the system-wide status breakdown in the pie chart and their pending approval count. The manager's own expense count is separate from the team's pending items.

![Manager Dashboard](screenshots/09_Manager_Dashboard.png)

#### Approval Queue
The Approvals page shows all pending expenses awaiting the manager's review. Each card displays the expense title, submitter, date, description, amount, and category. Clicking "Review" expands the approval panel.

![Approval Queue](screenshots/10_Approval_Queue.png)

#### Reviewing an Expense
When the manager clicks "Review", a comment field and action buttons appear. The manager types their review comment and clicks **Approve** (green) or **Reject** (red). Each decision is recorded with the manager's name, timestamp, and comment for the audit trail.

![Approval Review Panel](screenshots/15_Approval_Review_Panel.png)

#### After Approval
Once the manager approves an expense, the approval is recorded and the expense status updates. Expenses under $500 go directly to APPROVED. Expenses over $500 progress to Tier 2 (Finance/Admin approval) before reaching APPROVED status.

![Expense Approved](screenshots/16_Expense_Approved_Success.png)

#### Employee View After Approval
Back on the employee side, the expense list reflects the updated statuses. Employees can see which expenses have been approved, rejected, or are still pending review.

![Employee Expenses After Approval](screenshots/17_Employee_Expenses_After_Approval.png)

#### Expense Detail with Approval History
The expense detail page shows the full approval timeline including who approved/rejected, their comment, and when the decision was made.

![Expense Detail with Approval History](screenshots/18_Expense_Detail_With_Approval_History.png)

---

### 4. Admin Panel & Analytics

Admins have full system access including user management, system-wide expense visibility, and analytics dashboards.

#### Admin Dashboard
The admin dashboard shows system-wide statistics: total expenses across all users, pending count, total approved amount, and flagged expense count. The pie chart shows the distribution of all expenses by status.

![Admin Dashboard](screenshots/11_Admin_Dashboard.png)

#### Admin Panel (Full View)
The admin panel is the central management hub showing:
- **Summary cards**: Total Expenses, Total Users, Approved Amount, Flagged Count
- **Spending by Category**: Bar chart showing spending distribution across SOFTWARE, TRAVEL, MEALS, EQUIPMENT
- **Status Distribution**: Pie chart showing PENDING, APPROVED, REJECTED counts
- **Users Table**: All registered users with their name, email, role, and department
- **All Expenses Table**: Every expense in the system with amount and status

![Admin Panel](screenshots/12_Admin_Panel.png)

#### Admin Approval Queue
Admins can also review and approve/reject expenses, serving as Tier 2 approvers for high-value items that require additional authorization.

![Admin Approvals](screenshots/14_Admin_Approvals.png)

---

### 5. Reimbursement Processing

After an expense is fully approved, the finance team or admin can process it for reimbursement. The reimbursement page tracks the payment method, amount, status, and processing date.

![Reimbursements](screenshots/13_Reimbursements.png)

---

## DevOps & Deployment

LedgerFlow is fully containerized using Docker and orchestrated with Docker Compose. All four services run in isolated containers on a shared Docker network.

#### Docker Containers Running
All four services running and healthy: the React frontend (Nginx), Spring Boot backend, PostgreSQL database, and Redis cache.

![Docker Containers](screenshots/19_Docker_Containers_Running.png)

### Docker Compose Configuration

```yaml
services:
  postgres:
    image: postgres:15-alpine
    healthcheck: pg_isready
    ports: "5432:5432"

  redis:
    image: redis:7-alpine
    healthcheck: redis-cli ping
    ports: "6379:6379"

  backend:
    build: ./backend (multi-stage: Maven build → JRE runtime)
    depends_on: postgres (healthy), redis (healthy)
    ports: "8080:8080"

  frontend:
    build: ./frontend (multi-stage: Node build → Nginx)
    depends_on: backend
    ports: "3000:80"
```

### Multi-Stage Docker Builds
- **Backend Dockerfile**: Stage 1 compiles with Maven, Stage 2 copies the JAR into a slim JRE-only image
- **Frontend Dockerfile**: Stage 1 runs `npm build`, Stage 2 copies the static files into an Nginx image

---

## CI/CD Pipeline

GitHub Actions runs automatically on every push to `main` and on pull requests:

```
Push to main
    │
    ├── Backend Job (ubuntu-latest)
    │   ├── Setup JDK 17 (Temurin)
    │   ├── Cache Maven packages
    │   └── mvn clean verify (compile + test with H2)
    │
    ├── Frontend Job (ubuntu-latest)
    │   ├── Setup Node.js 18
    │   └── npm ci && npm run build
    │
    └── Docker Job (depends on both above)
        └── docker compose build --no-cache
```

---

## Quick Start

### Prerequisites
- Docker & Docker Compose installed
- (Optional) OpenAI API key for AI anomaly detection

### Run with Docker

```bash
# Clone the repository
git clone https://github.com/your-username/LedgerFlow.git
cd LedgerFlow

# (Optional) Set up environment variables
cp .env.example .env
# Edit .env to add OPENAI_API_KEY if desired

# Start all services
docker-compose up --build
```

### Access the Application
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ledgerflow.com | admin123 |
| Manager | manager@ledgerflow.com | manager123 |
| Employee | employee@ledgerflow.com | employee123 |

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Stateless JWT Auth** | Enables horizontal scaling — no server-side session storage needed |
| **Async Anomaly Detection** | `@Async` Spring workers ensure expense submission is not blocked by AI analysis |
| **Redis Dashboard Cache** | 5-minute TTL reduces database load on frequently-accessed analytics queries |
| **Multi-Stage Docker Builds** | Minimizes final image size (JRE-only for backend, Nginx-only for frontend) |
| **Tiered Approval Chain** | Configurable $500 threshold for escalating high-value expenses to Tier 2 |
| **BCrypt Password Hashing** | Industry-standard adaptive hashing protects stored credentials |
| **Heuristic Fallback** | When OpenAI API is unavailable, expenses over $2,000 are still flagged automatically |
| **Layered Architecture** | Controller → Service → Repository pattern keeps code modular and testable |

---

## License

MIT
