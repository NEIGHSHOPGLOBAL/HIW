# Home Interiors World — Product Flow & Architecture

> **Purpose:** A practical guide to what the product does, how a user moves through it, and where each responsibility lives in the codebase.
>
> This is an **as-built product guide**. It describes the current implementation first and calls out planned or incomplete behaviour separately.

## 1. What this product is

Home Interiors World helps a homeowner move from an interior idea to a usable next step:

1. Upload a room photo.
2. Choose room, style and design preferences.
3. Generate several AI design concepts.
4. See products that can create a similar look.
5. Connect with an interior professional when human help is needed.
6. Estimate quantities and costs for a real project with the Smart Calculator.

It also has two operating surfaces:

- **Professional experience:** a directory, profile, portfolio, verification and lead-management flow.
- **Admin experience:** operations, catalog, AI jobs, users, professionals, leads, credits, settings and audit visibility.

The central product loop is:

```text
Inspiration
  → AI concepts
  → products / Shop the Look
  → professional enquiry
  → project estimate
  → saved history and follow-up
```

## 2. Current product surfaces

| Surface | Main user | What it is for | Current entry |
|---|---|---|---|
| Public/mobile web app | Guest or homeowner | AI studio, products, professionals and calculator | `/` and Expo web bundle |
| AI Design Studio | Homeowner | Turn a room image into design variations | `/ai-design-studio` in the frontend |
| Marketplace | Homeowner | Browse furniture/products and follow affiliate links | `/marketplace`, `/api/products` |
| Professionals | Homeowner and professional | Discover professionals, apply, manage profile and leads | `/find-professionals`, `/api/professionals/*` |
| Smart Calculator | Homeowner/professional | Build a project estimate, BOQ and quotation | `/api/calc/*` |
| Admin console | Admin | Operate and moderate the platform | `/admin`, `/api/admin/*` |

The backend serves the compiled public app and the API from one Node process. The admin frontend is a separate React/Vite application whose build is served under `public/admin`.

## 3. The main user journey

```mermaid
flowchart TD
    A[Landing / Home] --> B{User intent}
    B --> C[Design my room]
    B --> D[Shop products]
    B --> E[Find a professional]
    B --> F[Estimate my project]

    C --> C1[Upload room photo or choose sample]
    C1 --> C2[Choose room, style and preferences]
    C2 --> C3{Authenticated?}
    C3 -->|No| C4[OTP login / registration]
    C4 --> C5[Restore draft]
    C3 -->|Yes| C5
    C5 --> C6{Enough credits?}
    C6 -->|No| C7[Buy credit package]
    C7 --> C6
    C6 -->|Yes| C8[Create AI job]
    C8 --> C9[Poll progress]
    C9 --> C10[View design variations]
    C10 --> G[Shop the Look / regenerate / connect expert]

    D --> D1[Browse catalogue]
    D1 --> D2[Open product]
    D2 --> D3[Visit seller / affiliate link]

    E --> E1[Filter directory]
    E1 --> E2[View profile and portfolio]
    E2 --> E3[Send enquiry or save professional]
    E3 --> E4[Professional follows up]

    F --> F1[Create calculator project]
    F1 --> F2[Add rooms and measurements]
    F2 --> F3[Run trade calculators]
    F3 --> F4[Review BOQ and quotation]

    G --> E3
    G --> F1
```

## 4. Flow A — AI Design Studio

### 4.1 Before generation

The user can start as a guest. A client `sessionId` is stored locally and sent as `X-Session-Id`, so uploads and unfinished work can be associated with the browser session.

1. The user uploads a room photo or selects a bundled sample room.
2. The upload is stored and an asset ID is returned.
3. The user selects:
   - room type;
   - interior style;
   - colour palette;
   - materials;
   - mood;
   - budget;
   - layout preference;
   - optional notes and room map.
4. The UI shows a review of the image and choices.
5. Generation is attempted only after the user is authenticated.

Upload types currently used:

| Type | Meaning |
|---|---|
| `room_photo` | Required source image |
| `room_map` | Optional floor plan or layout reference |
| `reference` | Reserved contract value; not used by the current wizard |

### 4.2 Authentication and credits

Authentication is deliberately placed at the generation boundary instead of blocking exploration:

```text
Guest prepares design
  → clicks Generate
  → OTP request and verification
  → existing user logs in OR new user is created
  → draft is restored
  → user confirms credit usage
  → generation starts
```

Current account rules:

- One generated image costs one credit.
- The default generation requests four images, so it costs four credits.
- A new account receives eight free credits.
- Credits are reserved before a job is created.
- A failed generation refunds the reservation.
- Every credit change is represented in the credit ledger.
- Credit packages use a mock Razorpay-shaped flow for now.

The server must remain the source of truth for balance, reservation, consumption and refund. The client must never decide that a payment or generation succeeded.

### 4.3 Generation pipeline

```mermaid
sequenceDiagram
    participant U as User
    participant API as Express API
    participant DB as MySQL / Sequelize
    participant G as Gemini service
    participant C as Product catalogue
    participant FS as Local storage

    U->>API: POST /api/uploads
    API->>FS: Save source image
    API->>DB: Save Asset
    API-->>U: assetId + preview URL

    U->>API: POST /api/design-jobs
    API->>DB: Reserve credits and create queued job
    API-->>U: jobId
    API->>G: Analyze room and create concepts
    G-->>API: room structure + concept briefs
    API->>C: Match shopping-list items
    API->>G: Generate each concept image
    G-->>API: Image data
    API->>FS: Save generated image
    API->>DB: Save Design and DesignItem records
    API->>DB: Complete job and consume credits

    loop Until finished
        U->>API: GET /api/design-jobs/:jobId
        API-->>U: status + progress or designs
    end
```

The worker is currently started with `setImmediate` inside the API process. It is asynchronous from the requester's perspective, but it is not yet a separate durable queue/worker process.

Job states:

```text
queued → processing → completed
                    ↘ failed → credit refund
```

### 4.4 After generation

Each design stores:

- generated image;
- title, badge, description and colour palette;
- shopping list;
- catalogue product matches;
- product references used during generation;
- cost estimate;
- favourite state.

The user can:

1. open and revisit a design;
2. rename it;
3. favourite it;
4. delete it;
5. download/use the image;
6. open Shop the Look;
7. visit a matched product;
8. generate more variations;
9. regenerate one card with changed preferences;
10. connect with a professional.

The normal “Generate More” path creates another full job. The playground path reuses the saved room structure and appends one new design without replacing the original.

## 5. Flow B — Products and Shop the Look

Products support discovery and attribution rather than a full checkout journey.

```text
Design shopping list
  → product matching
  → matched catalogue item
  → product detail
  → visit seller / merchant
  → AffiliateClick recorded
  → merchant redirect
```

There are two catalogue concepts:

- `Product`: the broader product model used by the professional/marketplace domain.
- `FurnitureProduct`: the curated furniture catalogue used by the current Shop the Look and affiliate flow.

Product matching happens during design generation where possible. Older saved designs can be rematched when opened if they do not yet have a shoppable match.

The current scope is **discovery + enquiry/affiliate attribution**, not cart, inventory reservation, shipping or order fulfilment.

## 6. Flow C — Professional discovery and leads

### 6.1 Homeowner side

```text
Open directory
  → filter by city/category
  → ranked professionals
  → open profile
  → inspect profile, portfolio and verification
  → save professional OR send enquiry
  → track enquiry in account history
```

Directory ranking currently combines configurable signals such as:

- city match;
- category match;
- profile completeness;
- verification status;
- years of experience.

The ranking configuration is admin-managed. The score is a discovery aid, not proof that one professional is objectively better.

### 6.2 Professional side

```text
Apply / sign in
  → create professional profile
  → add service areas, categories and portfolio
  → add credentials
  → submit / update verification
  → receive homeowner leads
  → add notes and update status
  → follow up and convert or close
```

Current professional account authentication is email/password with a JWT. Homeowner authentication is separate and uses the user/OTP flow.

Professional verification is separate from listing approval. A profile can be listed while verification is represented independently.

Lead lifecycle:

```text
new → viewed → contacted → qualified → proposal_sent → negotiation
                                                        ↘ won
                                                        ↘ lost
                                                        ↘ spam / archived
```

Every lead status change should create a status-history record. Lead notes are private operational context for the professional.

## 7. Flow D — Smart Calculator

The calculator turns a project brief into measurable quantities and an estimate. It is not a single calculator; it is a project workspace containing several pure calculation tools.

```mermaid
flowchart LR
    A[Create project] --> B[Select city / rate card]
    B --> C[Add rooms, dimensions, doors and windows]
    C --> D[Room totals]
    D --> E[Kitchen / wardrobe / ply]
    D --> F[Ceiling / paint / flooring]
    D --> G[Electrical / fees / margin / packages]
    E --> H[BOQ]
    F --> H
    G --> H
    H --> I[Quotation]
    H --> J[Project dashboard]
```

Important behaviour:

- A calculator project belongs to a logged-in user or anonymous session.
- A city can select a default rate card.
- Caller-provided rates override defaults.
- Room calculations feed dependent tools such as paint and flooring.
- Tool inputs and results are persisted, so the project can be resumed.
- BOQ combines manual lines with automatically generated lines from trade tools.
- Quotation and dashboard read the persisted project outputs.

The math itself lives in pure functions under `app/services/calculator`. `CalcProjectService` owns orchestration, defaults, ownership checks and persistence.

## 8. Admin operating flow

```text
Admin login
  → dashboard
  → inspect operational queue
  → review/update records
  → action is permission-checked
  → important action is audited
```

Admin areas currently exposed include:

- dashboard summary;
- design jobs and retry/delete actions;
- generated designs and assets;
- users;
- Gemini usage;
- settings;
- audit logs;
- professionals and verification status;
- leads;
- ranking configuration;
- listing plans and purchases;
- credit packages and purchases;
- products and furniture products;
- scraping/import operations;
- affiliate clicks;
- calculator rate cards and calculator settings.

Admin permissions are intentionally layered:

- authenticated admin access is required for the console;
- moderator-level actions can update operational records;
- super-admin actions include destructive changes, protected settings and audit-sensitive controls.

## 9. Request-to-data architecture

```text
Frontend / admin client
        │
        ▼
Express loader
  ├─ JSON / form parsing
  ├─ CORS
  ├─ public static files
  ├─ /api route tree
  └─ SPA fallback
        │
        ▼
Routes
  → middleware (identity, ownership, role, upload, validation)
  → controllers (HTTP translation)
  → services (business workflow)
  → repositories (database access)
  → Sequelize models
        │
        ├─ MySQL
        ├─ local public uploads/designs
        └─ Gemini / payment / affiliate integrations
```

### Responsibility rules

| Layer | Responsibility |
|---|---|
| Routes | Map HTTP paths to controller methods; apply route-level protection |
| Middleware | Identify requester, authenticate, authorize, validate and process uploads |
| Controllers | Read request data and return the API response; do not own business rules |
| Services | Own workflows, state changes, credit rules, matching and calculations |
| Repositories | Encapsulate reads/writes and relation loading |
| Models | Define Sequelize persistence models and associations |
| Support/config | IDs, JSON parsing, labels, storage paths, JWT, database and external config |
| Frontend | Guide the user through the journey, preserve drafts and poll asynchronous jobs |

## 10. Repository map

```text
server.js                         Application entry point
loaders/express.js                HTTP/static/API setup
loaders/database.js               Database connection and model initialization
routes/api.js                     Public/user API composition
routes/calc.js                    Smart Calculator routes
routes/admin.js                   Admin route composition
routes/admin-core.js              Admin operations
routes/admin-calc.js              Admin calculator/rate-card operations

app/controllers/                  HTTP adapters
app/controllers/admin/            Admin HTTP adapters
app/services/                     Product workflows
app/services/calculator/          Pure calculation functions
app/repositories/                 Database access
app/models/                       Sequelize models and associations
app/middlewares/                  Auth, ownership, validation, uploads, errors
app/http/                         Request validators and response envelope
config/                           Database, JWT, storage, Gemini and payment config
database/migrations/              Schema history
database/seeders/                 Demo data, rates and catalogue imports
admin/                            Admin source application
resources/views/                  Expo/React Native web source application
public/                           Built web app and served uploaded/generated assets
```

## 11. Core records and how they connect

```text
User
 ├─ CreditLedger
 ├─ CreditPayment → CreditPackage
 ├─ DesignJob
 │   └─ Design → DesignItem
 ├─ Lead
 └─ SavedProfessional → Professional

DesignJob
 ├─ room photo Asset
 ├─ optional room map Asset
 ├─ GeminiUsage
 └─ generated Design image Assets

Professional
 ├─ PortfolioItem
 ├─ Credential
 ├─ Verification
 ├─ Lead
 ├─ LeadStatusHistory
 ├─ LeadNote
 └─ PlanPurchase → ListingPlan

CalcProject
 ├─ CalcRoom
 ├─ CalcToolData
 ├─ CalcBoqLine
 └─ Quotation
```

The main ownership boundary is:

- a homeowner sees only their own jobs, credits, designs, leads and calculator projects;
- an anonymous requester can access only records tied to the same `X-Session-Id`;
- a professional sees only their own professional workspace and leads;
- admins can operate across records according to role.

## 12. Important current implementation facts

These are useful when changing the system:

1. **There are two authentication domains.** User OTP/JWT and professional email/password/JWT are not the same account flow.
2. **AI generation requires a logged-in user.** Uploads can be anonymous, but `POST /api/design-jobs` rejects an unauthenticated requester.
3. **Ownership is checked in services.** Do not rely only on frontend route hiding or controller parameters.
4. **The AI worker is in-process.** A process restart can interrupt a running generation; durable background jobs are future hardening.
5. **Generated media is local filesystem media today.** `public/uploads` and `public/designs` are part of the current deployment model.
6. **Payments are mocked.** Real Razorpay requires server-side signature verification, webhooks and idempotency before production use.
7. **The product is not yet a full e-commerce checkout.** Product visits and affiliate attribution are the implemented commercial path.
8. **The large earlier architecture specification contains future modules.** Messaging, CMS, full saved collections, campaigns and a generalized requirements/matching marketplace should not be assumed to exist unless corresponding code is added.

## 13. API groups at a glance

### Public and homeowner

```text
GET    /api/health
POST   /api/uploads
POST   /api/auth/otp/request
POST   /api/auth/otp/verify
GET    /api/auth/me
PUT    /api/auth/profile
GET    /api/products
GET    /api/products/:id
GET    /api/products/:id/visit
GET    /api/professionals
GET    /api/professionals/:id
POST   /api/leads/connect
GET    /api/me/designs
POST   /api/design-jobs
GET    /api/design-jobs/:jobId
GET    /api/designs/:designId
PATCH  /api/designs/:designId
PATCH  /api/designs/:designId/favourite
DELETE /api/designs/:designId
GET    /api/calc/projects
POST   /api/calc/projects
GET    /api/calc/projects/:id
PUT    /api/calc/projects/:id/rooms
PUT    /api/calc/projects/:id/tools/:tool
GET    /api/calc/projects/:id/boq
POST   /api/calc/projects/:id/quotation
```

### Professional

```text
POST   /api/professionals/apply
POST   /api/professionals/login
GET    /api/professionals/me
PUT    /api/professionals/me
GET    /api/professionals/me/leads
PATCH  /api/professionals/me/leads/:leadId
POST   /api/professionals/me/leads/:leadId/notes
GET/POST/PUT/DELETE /api/professionals/me/portfolio/*
GET/POST/PUT/DELETE /api/professionals/me/credentials/*
GET    /api/professionals/me/verification
POST   /api/professionals/me/verification/submit
```

### Admin

```text
/api/admin/login
/api/admin/dashboard/*
/api/admin/design-jobs/*
/api/admin/designs/*
/api/admin/assets/*
/api/admin/users/*
/api/admin/professionals/*
/api/admin/leads/*
/api/admin/products/*
/api/admin/furniture-products/*
/api/admin/credit-packages/*
/api/admin/listing-plans/*
/api/admin/settings
/api/admin/audit-log
/api/admin/ranking-config
```

## 14. Change guide

When adding or changing a feature, follow the user journey rather than starting with a table:

1. Define the user outcome and the states the user can see.
2. Identify the owning record and its ownership rule.
3. Add/adjust the route and request validation.
4. Put workflow rules in a service.
5. Keep database access in a repository.
6. Add migration/model associations and seed data if needed.
7. Update the frontend flow, including loading, failure, retry and resume states.
8. Add admin visibility for anything that can fail, consume credits, affect trust or create a lead.
9. Add an audit or ledger record for money, credits, permissions, verification or destructive actions.
10. Update this document when the user journey or ownership boundary changes.

## 15. One-line summary

**A homeowner uploads a room, chooses a direction, authenticates and spends credits to generate AI concepts; those concepts lead to products, professionals and project estimates, while the API, database, local media store and admin console coordinate the lifecycle.**
