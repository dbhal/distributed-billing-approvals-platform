# LedgerFlow - Distributed Billing and Approvals Platform

A full-stack enterprise expense management system with multi-tier approval workflows, AI-powered anomaly detection, and real-time analytics dashboards.

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌────────────┐
│  React 18   │────>│  Spring Boot 3.2 │────>│ PostgreSQL │
│  Frontend   │<────│  REST API        │<────│   15       │
│  Tailwind   │     │  Java 17         │     └────────────┘
└─────────────┘     │                  │     ┌────────────┐
                    │  JWT Auth        │────>│   Redis 7  │
                    │  Async Workers   │     │   Cache    │
                    │  OpenAI API      │     └────────────┘
                    └──────────────────┘
```

## Key Features

### Multi-Tier Approval Workflow
- **Tier 1 (Manager)**: All expenses require manager approval
- **Tier 2 (Finance)**: Expenses exceeding $500 require additional finance approval
- Automatic status progression through the approval chain

### AI-Powered Anomaly Detection
- Asynchronous OpenAI API integration analyzes expense patterns
- Flags irregular submissions with risk scores
- Fallback heuristic engine for expenses > $2,000 when API is unavailable

### Role-Based Access Control
| Role | Permissions |
|------|------------|
| EMPLOYEE | Submit expenses, view own history |
| MANAGER | Approve/reject (Tier 1), team oversight |
| FINANCE | Approve/reject (Tier 2), process reimbursements |
| ADMIN | Full system access, user management, analytics |

### Dashboard Analytics
- Real-time expense statistics with Redis caching (5-min TTL)
- Category-wise spending breakdown (Bar Charts)
- Status distribution visualization (Pie Charts)
- Monthly spending trends (Line Charts)

### Reimbursement Processing
- Finance team processes approved expenses for reimbursement
- Tracks reimbursement method and status
- Complete audit trail

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Recharts, Tailwind CSS |
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | PostgreSQL 15 |
| Caching | Redis 7 |
| Auth | JWT (jjwt 0.12.5), BCrypt |
| AI | OpenAI API (GPT-4) |
| DevOps | Docker, Docker Compose, GitHub Actions CI/CD |
| Testing | JUnit 5, H2 in-memory DB |

## Project Structure

```
LedgerFlow/
├── backend/
│   ├── src/main/java/com/ledgerflow/
│   │   ├── config/          # Security, CORS, Redis config
│   │   ├── controller/      # REST endpoints (6 controllers)
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── exception/       # Global error handling
│   │   ├── model/           # JPA entities & enums
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT provider & auth filter
│   │   └── service/         # Business logic (6 services)
│   ├── src/main/resources/
│   │   ├── application.yml  # Multi-profile config
│   │   └── data.sql         # Seed data
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, StatusBadge, StatsCard
│   │   ├── context/         # AuthContext (JWT management)
│   │   ├── pages/           # 8 page components
│   │   └── services/        # Axios API layer
│   ├── nginx.conf           # Reverse proxy config
│   └── Dockerfile
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Expenses
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Submit new expense |
| GET | `/api/expenses` | List user's expenses |
| GET | `/api/expenses/{id}` | Get expense details |

### Approvals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/approvals/pending` | List pending approvals |
| POST | `/api/approvals/{expenseId}` | Approve or reject |
| GET | `/api/approvals/{expenseId}/history` | Approval timeline |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | System-wide statistics |
| GET | `/api/admin/expenses` | All expenses |
| GET | `/api/admin/users` | User management |

## Quick Start

### Prerequisites
- Docker & Docker Compose
- (Optional) OpenAI API key for AI anomaly detection

### Run with Docker

```bash
# Clone the repository
git clone https://github.com/your-username/LedgerFlow.git
cd LedgerFlow

# Set environment variables (optional)
cp .env.example .env
# Edit .env to add OPENAI_API_KEY

# Start all services
docker-compose up --build
```

Access the application:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **API Docs**: http://localhost:8080/swagger-ui.html

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ledgerflow.com | admin123 |
| Manager | manager@ledgerflow.com | manager123 |
| Employee | employee@ledgerflow.com | employee123 |

## Database Schema

```sql
users           ─┐
  id, email,     │
  password,      │   expenses          approvals
  full_name,     ├──> id, title,    ──> id, expense_id,
  role,          │    amount,           tier, decision,
  department     │    category,         comment, decided_at
                 │    status,
                 │    submitted_by   anomaly_flags
                 │    submitted_at  ──> id, expense_id,
                 │                      risk_score, reason
                 │   reimbursements
                 └──> id, expense_id,
                      amount, method,
                      status, processed_at
```

## CI/CD Pipeline

GitHub Actions workflow runs on every push:
1. **Backend Build** - Maven compile and test with H2
2. **Frontend Build** - npm install and production build
3. **Docker Build** - Validates docker-compose configuration

## Design Decisions

- **Stateless JWT Auth**: Enables horizontal scaling without session management
- **Async Anomaly Detection**: Non-blocking AI analysis via `@Async` Spring workers
- **Redis Caching**: Dashboard stats cached to reduce DB load on frequent reads
- **Multi-stage Docker Builds**: Minimizes image size (JRE-only runtime, Nginx-only frontend)
- **Tiered Approvals**: Configurable threshold ($500) for multi-level approval chains

## License

MIT
