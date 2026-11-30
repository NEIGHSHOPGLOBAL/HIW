# Home Interiors World — Overall Product Flow

**Service:** SM-L1 · **Project:** `/var/www/interiorsdesignworld`  
**Product:** AI Design Studio + Marketplace + Professionals + Insights  
**Stack:** Node/Express/Sequelize (MySQL) API + Expo React Native Web frontend  
**AI:** Google Gemini (analyze room → generate concept variations)

This document describes the **end-to-end user flow** for uploading a room image, choosing options, generating design variations, and what happens next.

---

## 1. High-level journey

```mermaid
flowchart TD
  A[Landing / AI Design Studio] --> B{Entry}
  B -->|Upload room photo| C[POST /api/uploads type=room_photo]
  B -->|Try sample room| C
  C --> D[Step 1: Room Type]
  D --> E[Step 2: Interior Style]
  E --> F[Step 3: Preferences + optional room map]
  F --> G[Step 4: Review]
  G --> H[POST /api/design-jobs]
  H --> I[Steps 5–6: Progress while polling]
  I --> J[Step 7: Design variations]
  J --> K{User action}
  K -->|Shop the Look| L[Match products → affiliate visit]
  K -->|Generate More| H
  K -->|Playground tweak| M[POST regenerate single design]
  K -->|Connect experts| N[Lead / professional connect]
  M --> J
```

**Marketing slogan path (overview page):**  
Upload a photo → Get AI designs → Shop the look → Connect with experts

---

## 2. Entry points (before the wizard)

| Entry | What happens |
|-------|----------------|
| **Upload your space** | User picks a local image → `POST /api/uploads` with `type=room_photo` → stores `roomPhotoAssetId` + preview URL → opens 7-step flow at Step 1 |
| **Try a sample room** | Bundled sample (living/bedroom/kitchen/…) is uploaded as `room_photo` the same way → flow starts with that room pre-selected |
| **Header CTA “Start Designing”** | Navigates to `/ai-design-studio` overview |

Anonymous users are tracked with a client `sessionId` (UUID in `localStorage`, sent as `X-Session-Id`).

---

## 3. Upload flow (images)

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend (aiDesignStudioApi)
  participant API as POST /api/uploads
  participant S as UploadService
  participant DB as assets table
  participant FS as public/uploads/

  U->>FE: Select image (photo or map)
  FE->>API: multipart file + type + X-Session-Id
  API->>S: validate MIME/size, assign assetId
  S->>FS: save file
  S->>DB: create Asset row
  API-->>FE: { assetId, type, url, mimeType, width, height }
  FE->>FE: store assetId in selections
```

### Upload types

| `type` | When | Required? |
|--------|------|-----------|
| `room_photo` | Landing upload / sample room | **Yes** — generation blocked without it |
| `room_map` | Optional floor-plan in preferences step | No — Gemini infers layout from photo alone |
| `reference` | Reserved in API contract | Not used in current wizard UI |

Accepted: JPEG / PNG / WebP (suggested max ~10 MB).

---

## 4. Wizard steps & options

Progress UI collapses the 7 steps into 3 stages: **Room Type → Style & Preferences → Generate Design**.

| UI step | Screen | User choices (options) | Saved into job as |
|---------|--------|------------------------|-------------------|
| **1** | Room Type | `living` · `bedroom` · `kitchen` · `office` · `bathroom` · `dining` · `outdoor` · `other` (+ custom name) | `roomType` / `roomTypeOther` |
| **2** | Interior Style | `modern` · `minimal` · `luxury` · `industrial` · `scandinavian` · `bohemian` · `traditional` · `contemporary` | `styleId` |
| **3** | Preferences | **Colour palettes** (multi): neutral, warm, cool, bold, earthy, pastel, monochrome (+ optional custom hex) · **Materials** (multi): wood, marble, stone, metal, glass, fabric, leather · **Mood**: calm, vibrant, classy, simple, cozy · **Budget**: budget / mid / premium / luxury · **Layout**: keep / suggest / ai · **Notes** free text · optional **room map** upload | `preferences{}` + optional `roomMapAssetId` |
| **4** | Review | Confirm photo + all selections → **Generate My Designs** | Triggers create job |
| **5–6** | Progress | “Creating Your Dream Space…” — polls every ~3s | — |
| **7** | Results | 4 concept cards (variations) | `designs[]` |

### Job payload shape (create)

```json
{
  "roomPhotoAssetId": "ast_...",
  "roomMapAssetId": "ast_...",          // optional
  "roomType": "living",
  "roomTypeOther": null,
  "styleId": "modern",
  "preferences": {
    "colourPalettes": ["neutral"],
    "customColorHex": "#C4A484",
    "materials": ["wood"],
    "mood": "calm",
    "budget": "mid",
    "layout": "keep",
    "notes": ""
  },
  "options": { "conceptCount": 4 },
  "sessionId": "<uuid>"
}
```

`options.conceptCount` defaults to **4** — that is how many design **variations** Gemini is asked to produce per job.

---

## 5. Design generation pipeline (backend)

```mermaid
flowchart LR
  A[POST /api/design-jobs] --> B[Job status: queued]
  B --> C[Worker: processing]
  C --> D[Gemini analyze photo ± map]
  D --> E[roomStructure + N concept briefs]
  E --> F[For each concept: Gemini generateImage]
  F --> G[Save image under public/designs/]
  G --> H[Match shopping list → catalog products]
  H --> I[Job status: completed]
  C -.->|error| J[status: failed + user message]
```

### API surface

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/uploads` | Store room photo / map / reference |
| `POST` | `/api/design-jobs` | Create job → kick async Gemini worker |
| `GET` | `/api/design-jobs/:jobId` | Poll status / fetch completed designs |
| `POST` | `/api/design-jobs/:jobId/designs/:designId/regenerate` | Playground: one new variant |
| `POST` | `/api/designs/:id/match-products` | Refresh shopping-list catalog matches |
| `GET` | `/api/products/:id/visit` | Affiliate click-through (+ attribution) |

### Job statuses

`queued` → `processing` → `completed` | `failed`

Progress roughly: 10% start → 35% after analyze → up to ~95% as each variation image is generated → 100% done.

### Each completed design variation includes

- `id`, `title`, `badge`, `description`
- `imageUrl` (generated render)
- `colors[]` (palette hexes)
- `shoppingList[]` (furniture/decor suggestions, optionally matched to marketplace products)

---

## 6. Variations — how users get more designs

There are **three** variation paths:

### A. Initial batch (default)

One job with `options.conceptCount: 4` → four distinct concepts for the same room + options.

### B. Generate More / More Variations (Step 7)

Creates a **new full design job** with the same payload (photo, map, style, preferences) and returns another set of concepts. User is sent back through progress steps, then to results again.

### C. Design Playground (per-card tweak)

User opens playground on one result card and changes:

- Style
- Colour palettes
- Materials
- Mood

Then calls regenerate. Backend **reuses** the job’s stored `roomStructure` (no full re-analyze), generates **one new image**, and **appends** it as a new design row next to the original (non-destructive).

```mermaid
flowchart TD
  R[Step 7 results] --> G[Generate More]
  R --> P[Open Playground on one card]
  G --> NJ[New design-job · 4 concepts]
  P --> RG[regenerate endpoint · 1 concept]
  NJ --> R
  RG --> R
```

---

## 7. After designs — shopping & leads

```mermaid
flowchart TD
  D[Design card] --> S[Shop the Look]
  D --> V[View details]
  D --> E[Connect with experts]
  S --> M[match-products / shoppingList]
  M --> C[Product click → /products/:id/visit]
  C --> A[AffiliateClick logged · merchant redirect]
  E --> L[Lead capture / professional connect APIs]
```

- **Shop the Look** uses the design’s shopping list; unmatched items show as “not in catalog yet,” with similar products + Marketplace link.
- **Product visits** can attribute clicks back to the originating `designJobId` for admin conversion tracking.

---

## 8. Related app areas (outside the studio wizard)

| Area | Route / API | Role in overall product |
|------|-------------|-------------------------|
| Home | `/` | Marketing entry |
| Marketplace | `/marketplace` · `GET /api/products` | Furniture catalog / affiliate |
| Professionals | `/find-professionals` · `/api/professionals/*` | Directory, apply, dashboard, leads |
| Insights | `/insights` · `/api/insights` | AI-published content |
| Auth | WhatsApp OTP (`/api/auth/whatsapp-otp/*`) | Phone verify (session/JWT not fully wired yet) |
| Admin | `/api/admin/*` | Jobs, attribution, catalog, Gemini usage |

---

## 9. Request ownership model

| Mode | How it works |
|------|----------------|
| Anonymous (current default) | Client `sessionId` on create + poll; job bound to session |
| Logged-in (optional) | Bearer token binds job to `userId` if present |

Poll access: owning user **or** matching `X-Session-Id`.

---

## 10. Key source files

| Layer | Path |
|-------|------|
| Wizard orchestration | `resources/views/src/views/AIDesignStudioView.js` |
| Steps 1–7 UI | `resources/views/src/components/AIDesignStudio/*` |
| Frontend API client | `resources/views/src/services/aiDesignStudioApi.js` |
| Routes | `routes/api.js` |
| Upload | `app/controllers/UploadController.js` · `app/services/UploadService.js` |
| Jobs / variations | `app/services/DesignJobService.js` |
| Gemini analyze + image | `app/services/GeminiService.js` |
| Product match | `app/services/ProductMatchService.js` |
| API contract | `AI_DESIGN_API_REQUIREMENTS.md` |
| Implemented snapshot | `currentflow.txt` |

---

## 11. One-line summary

**User uploads a room photo (optional floor map) → picks room type, style, and preference options → backend creates a design job → Gemini analyzes the space and generates N visual variations → user shops matched products, regenerates tweaks in the playground, or connects with design experts.**

