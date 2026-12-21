1. High-Level Design (HLD)

[ Browser (React SPA) ]
         │
         │  HTTPS / REST JSON (Authorization: Bearer <JWT>)
         ▼
[ AWS EC2 / App Host ]
   ├── Nginx (Reverse Proxy + serves static React build)
   └── Docker Compose
         ├── Spring Boot API (:8080)
         │     ├── Security Filter Chain (JWT validation)
         │     ├── Controllers (REST + Swagger/OpenAPI)
         │     ├── Services (Business logic + RBAC checks)
         │     ├── Repositories (Spring Data JPA)
         │     └── Flyway (Schema migrations on startup)
         └── MySQL 8 (:3306, private Docker network)


2. Monorepo Structure

OpsTick/
├── .github/
│   └── OpsTick/          # GitHub Actions CI/CD YAML files
├── docs/
│   ├── HLD.md              # Architecture decisions & diagrams
│   └── LLD.md              # ER diagram, API contract
├── backend/                # Spring Boot (Maven or Gradle)
│   ├── src/main/java/.../
│   │   ├── config/         # Security, Swagger, CORS
│   │   ├── controller/     # REST endpoints
│   │   ├── dto/            # Request/Response records (never expose Entities!)
│   │   ├── entity/         # JPA entities
│   │   ├── exception/      # Global @RestControllerAdvice handler
│   │   ├── repository/     # Spring Data JPA interfaces
│   │   ├── security/       # JWT util & filter
│   │   └── service/        # Business logic
│   └── src/main/resources/
│       ├── db/migration/   # Flyway V1__, V2__ SQL scripts
│       └── application.yml
├── frontend/               # React (Vite)
│   ├── src/
│   │   ├── api/            # Axios instance + interceptors
│   │   ├── components/     # Reusable UI (Kanban card, modals)
│   │   ├── features/       # Auth, Workspaces, Board
│   │   └── pages/
└── docker-compose.yml      # Local MySQL + Backend setup

