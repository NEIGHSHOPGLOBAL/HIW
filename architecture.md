# HYNT-Style Home & Interiors Discovery Platform
## Product, UX, System Architecture & Implementation Specification

**Document type:** Product and technical architecture  
**Reference product:** HYNT — public website and iOS/Android app  
**Target:** A functionally comparable home, interiors and professional-discovery ecosystem  
**Market assumption:** India-first, multi-city, INR, phone OTP authentication  
**Status:** Implementation blueprint

---

## 1. Product objective

Build a complete home and interiors discovery platform connecting:

1. **Homeowners / customers** looking for professionals, ideas, products and project help.
2. **Professionals / businesses** such as interior designers, architects, contractors, electricians, carpenters, painters, lighting stores, furniture brands and other home-service providers.
3. **Brands / product sellers** listing products and receiving product enquiries or quote requests.
4. **Platform administrators** operating verification, moderation, categories, leads, content, advertisements, support and analytics.

The product is not merely a professional directory. It combines:

- Professional discovery and local SEO landing pages.
- Visual inspiration feed for real homes, projects, albums and videos.
- Product discovery with seller details and quick quote requests.
- Requirement posting and matching with relevant professionals.
- Professional profiles, portfolios, reviews and direct enquiry channels.
- Saved ideas and collections.
- Articles/blogs and editorial content.
- Notifications, sponsored placements and platform administration.
- A mobile-first experience with a responsive public website.

### 1.1 Product principles

- Visual-first: large, high-quality project photography is central to discovery.
- Trust-first: clear verification status, real portfolios, transparent profile information and moderated reviews.
- Low-friction: a homeowner should be able to submit a requirement in approximately 60 seconds.
- Professional-first tools: make profile publishing, content upload and lead follow-up straightforward.
- Local relevance: city, locality, service radius and project type must influence discovery.
- SEO by design: public profiles, categories, cities, products and projects must have crawlable web pages.
- Consent and privacy: phone/email details and lead information must only be shared according to explicit user actions and platform policy.

---

## 2. Reference research and scope boundaries

The public HYNT experience describes three main discovery pillars: professionals, real-home inspiration and products. Its public professional pages expose business details, location, verification, work/portfolio images, services, project types, design styles, typical project size, budget range, reviews and inquiry/call/WhatsApp actions.

The mobile app's public release notes also describe global search, separate Explore areas for Professionals / Ideas / Products, articles with author details, video uploads, upload queue/retry, saved collections, product categories, seller details, quick quotes, profile/project ratings and reviews, sponsored product placements, shareable deep links, lead notifications and professional lead management.

This specification uses those publicly visible capabilities as the reference. HYNT's private backend, internal algorithms, admin screens, exact APIs, unpublished business rules and exact source design tokens are not publicly observable. Where these are not verifiable, this document defines a complete implementation-ready equivalent rather than claiming to reproduce hidden internals.

**Brand/IP rule:** Use the reference product for functional analysis only. Create original name, logo, illustrations, copy, icons, photos, and visual assets. Do not scrape or reuse HYNT's private data, source code, customer data, proprietary media, or trademarks.

---

## 3. User roles and permissions

Use role-based access control (RBAC) plus resource ownership checks. A single person may have multiple capabilities (for example, a homeowner can also own a professional business).

### 3.1 Roles

| Role | Main capabilities |
|---|---|
| Guest | Browse public pages, search, view public profiles/projects/products/articles |
| Homeowner | Manage account, save ideas, collections, post requirements, send enquiries, message professionals, submit eligible reviews, track enquiries |
| Professional owner | Create/manage business profile, add team members, publish projects/albums/videos, list products, manage leads, reply to reviews, view analytics |
| Professional team member | Access assigned business workspace according to owner-granted permissions |
| Brand / seller | Manage brand profile, products, inventory/status, quote enquiries and seller team |
| Content moderator | Review reported profiles, projects, products, comments, reviews and media |
| Verification operator | Review business and identity evidence; approve, reject or request changes |
| Support operator | View support cases and limited user/lead information according to permission |
| Marketing manager | Manage sponsored placements, campaigns, banners, coupons and editorial promotions |
| Admin | Manage operational modules and users, excluding protected super-admin controls |
| Super admin | Full access, roles, platform settings, audit logs, billing configuration and admin management |

### 3.2 Permission rules

- Guests can read only published and public records.
- Homeowners can edit only their own account, requirements, saved collections and enquiries.
- Business owners can edit only businesses they own or are explicitly assigned to.
- Team permissions are granular: `profile.read`, `profile.update`, `leads.read`, `leads.update`, `content.create`, `content.publish`, `products.manage`, `analytics.read`, `team.manage`.
- A verified badge is granted only by an authorized verification workflow, never by a client-side flag.
- Admin actions that affect trust, visibility, payment or account access must be written to an immutable audit log.
- Support and moderation interfaces must mask sensitive contact data unless access is required for the task.

---

## 4. Applications and surfaces

Build one shared backend serving the following interfaces.

### 4.1 Customer mobile app

Platforms: Android and iOS.

Primary navigation (bottom tabs):

1. **Home** — personalised discovery feed, featured professionals, inspiration and products.
2. **Explore** — search and category entry points for Professionals, Ideas and Products.
3. **Create (+)** — post inspiration/project content if eligible, or open the relevant creation actions.
4. **Saved** — saved items and user-created collections.
5. **Profile** — homeowner profile, requirements, enquiries, reviews, settings and support.

The exact bottom-tab labels can be tuned after screenshot-level UI review. Keep navigation consistent and predictable.

### 4.2 Professional mobile experience

The same app can support professional accounts with role-aware navigation. On professional login/onboarding, route the user to their business profile or professional workspace.

Professional workspace sections:

- Overview
- Business profile
- Portfolio / Projects
- Albums and videos
- Products (for eligible sellers)
- Leads / Enquiries
- Reviews
- Insights / Analytics
- Team and access
- Verification
- Settings

### 4.3 Responsive website

Public website:
- Homepage and discovery landing pages.
- City/category professional directories.
- Public professional profile pages.
- Public project pages.
- Public product and seller pages.
- Inspiration / idea pages.
- Articles and editorial pages.
- Requirement submission landing flow.
- Professional registration and business listing flow.
- Legal pages, contact, help and support.

Authenticated web workspace:
- Homeowner account and saved collections.
- Professional dashboard.
- Seller dashboard.
- Admin console (separate protected route and permission boundary).

### 4.4 Admin console

Desktop-first React dashboard with:
- KPI overview
- User and business management
- Verification queues
- Content moderation
- Leads and requirement monitoring
- Product/catalogue management
- Category and taxonomy management
- Reviews and reports
- Sponsored placements and ad campaigns
- Editorial CMS
- Notifications and templates
- Support tickets
- Plans, subscriptions and transactions (if monetisation is enabled)
- Audit logs and configuration

---

## 5. Complete user journeys

## 5.1 Guest → homeowner registration

1. Guest opens website/app.
2. Guest can browse public professionals, projects, ideas and products without creating an account.
3. Guest taps Save, Post Requirement, Send Inquiry, Write Review or another protected action.
4. Show a lightweight sign-in sheet.
5. Enter mobile number.
6. Send OTP through an approved SMS/WhatsApp provider.
7. Verify OTP with expiry, retry limits and abuse protection.
8. Create or restore account.
9. Ask for name and optional email; collect consent and notification preferences.
10. Ask for city/location only when it improves discovery or is required for a requirement.
11. Route to the action the user originally attempted.

Do not force a long onboarding form before the user can explore.

## 5.2 Homeowner onboarding

Collect progressively:
- Full name
- Mobile number (verified)
- Email (optional initially)
- Profile photo (optional)
- Preferred city / locality
- Homeowner or other customer intent
- Optional home/project interests

Avoid asking for budget, property details or project address until the requirement flow needs them.

## 5.3 Homeowner requirement posting (target: under 60 seconds)

### Step 1 — What do you need?
Choose one or more categories:
- Interior Designing
- Architecture
- Civil / General Contractor
- Furniture
- 3D Rendering & Drawings
- Bathroom & Sanitaryware
- CCTV & Security
- Doors & Windows
- Flooring
- Hardware & Fittings
- Home Décor & Accessories
- HVAC Solutions
- Lighting
- Modular Solutions
- Paints & Wall Finishes
- Photography & Styling
- Rugs & Curtains
- Solar Solutions
- Vastu
- Wall Panels & Claddings
- Electricians
- Carpenters
- Painters
- Other

Categories must be admin-managed, hierarchical and translatable.

### Step 2 — Project details
- Property / project type: 1BHK, 2BHK, 3BHK, 4BHK+, bungalow, villa, penthouse, office, retail, restaurant, hospitality, other.
- Services required.
- Project size range (optional).
- Design style (optional): Modern, Contemporary, Minimal, Luxury, Scandinavian, Japandi, Industrial, Bohemian, Classic, Rustic, Traditional Indian, Mid-century, etc.
- Description / scope.
- Upload reference photos or floor plan (optional).

### Step 3 — Location and budget
- City
- Locality / PIN code
- Service preference: local / remote / pan-India
- Budget range (category-dependent; optional if user is unsure)
- Timeline: immediately, within 1 month, 1–3 months, 3–6 months, planning only.

### Step 4 — Contact and consent
- Name and verified phone
- Preferred contact method: platform message, phone, WhatsApp
- Consent to share requirement details with matching professionals
- Privacy notice

### Step 5 — Matching and confirmation
1. Validate input and create requirement.
2. Generate a unique requirement reference.
3. Match eligible professionals using category, service, location, service radius, project type, budget compatibility, verification and availability.
4. Show a confirmation screen.
5. Notify matched professionals according to the matching and notification policy.
6. Show requirement status and incoming responses in the homeowner's account.
7. Allow homeowner to browse matching professionals independently.

Requirement states:
`draft → submitted → matching → sent_to_professionals → responses_received → shortlisted → converted / closed / cancelled / expired`

Allow multiple professionals to receive a requirement only after the homeowner consents. Prevent exposing the full phone number before an accepted contact action or explicit consent.

## 5.4 Professional registration and onboarding

### Entry points
- “List your business”
- “I have a business”
- Professional CTA from public website
- Professional account switch / role selection in app

### Step 1 — Account
- Mobile OTP
- Name
- Email
- Password only if password login is enabled; OTP-first is preferred

### Step 2 — Business identity
- Business / studio name
- Profile type: individual professional, consultancy, firm, contractor, retailer, manufacturer, brand, service provider
- Primary category
- Additional categories
- Year established / years of experience
- Team size (optional)
- Website and social links (optional)

### Step 3 — Location and service coverage
- Registered / primary city
- Office address (private by default; public address is a separate choice)
- Service cities and localities
- Service radius or pan-India / remote service
- Map pin (optional)

### Step 4 — Profile details
- Logo / profile image
- Cover image
- Short description
- Detailed about section
- Services offered
- Project types served
- Design styles
- Typical project size
- Typical budget ranges
- Nature of business
- Languages
- Contact preferences
- Business hours (optional)

### Step 5 — Verification
Collect only what is necessary for the chosen verification level:
- Business registration evidence, where applicable
- GSTIN, where applicable
- Professional registration / licence where legally relevant
- Identity and authority evidence
- Website/domain or business address evidence
- Portfolio ownership declaration

Verification statuses:
`not_started → submitted → under_review → changes_requested → approved / rejected → suspended / expired`

Show distinct labels such as “Phone verified”, “Business verified” and “Professional credential verified”. Never imply government accreditation if the platform only checked a phone number or business document.

### Step 6 — Publish profile
- Preview profile
- Accept platform terms and content licence
- Submit for moderation
- Publish immediately as unverified or after approval according to platform policy
- Show profile completion checklist
- Route new professional to their profile/workspace

## 5.5 Professional profile management

Public profile fields:
- Business name, logo and cover
- Category and location
- Verification indicators
- Short and full description
- Since year / experience
- Number of published projects
- Portfolio grid
- Services offered
- Project types
- Design styles
- Typical project size
- Typical budget range
- Nature of business
- Areas served
- Reviews and rating summary
- Contact actions: Send Inquiry, Call, WhatsApp (only where enabled)
- Similar professionals
- Breadcrumbs and related categories/cities
- Share profile

Profile completion score should be calculated server-side and should not be treated as a verification score.

## 5.6 Projects, albums and videos

A professional can create:
- Project: a completed or in-progress real-world project.
- Album: a curated set of images/videos.
- Standalone inspiration post: content intended for discovery.
- Video post: short-form visual content.

Project fields:
- Title
- Description
- Project type
- City
- Property type
- Area / size range
- Design style
- Services involved
- Completion year (optional)
- Budget range (optional and configurable)
- Cover media
- Gallery media
- Credits / collaborators (optional)
- Related products (optional)
- Visibility and moderation status

Media upload flow:
1. Client requests signed upload URL.
2. Client uploads directly to object storage.
3. Backend records upload completion.
4. Media processing worker generates thumbnails, responsive image sizes and video renditions.
5. Failed uploads remain in a retry queue.
6. User sees upload progress, retry and remove controls.
7. Content is submitted for moderation.
8. Approved content is published to profile and discovery feed.

Support multiple images, videos, upload progress, resumable/retry behaviour, captions, ordering and cover selection.

## 5.7 Product and seller discovery

Product categories can include furniture, lighting, decor, rugs, curtains, modular solutions, flooring, paints, hardware, sanitaryware, doors/windows and other home products.

Product listing fields:
- Product name
- Category and subcategory
- Brand
- Seller / business
- Description
- Images and optional video
- Price or “Price on request”
- Price unit (piece, set, sq ft, etc.)
- Product specifications
- Materials / finish / dimensions
- Availability status
- Delivery/service regions
- Warranty information (optional)
- Related projects / professionals
- Quote CTA
- Published / sponsored status

Product journey:
1. Browse category cards.
2. Filter/search products.
3. Open product detail.
4. View images, specifications, seller details and related projects.
5. Tap Quick Quote / Send Inquiry.
6. Submit quantity, location and message.
7. Create product lead and notify seller.
8. Seller responds through lead workspace.
9. Customer can compare responses and contact seller.

MVP should be a discovery and enquiry marketplace, not a full checkout/e-commerce system. Add cart, inventory reservation, payments, shipping, returns and tax invoices only if explicitly required in the commercial scope.

## 5.8 Search and discovery

One global search interface across:
- Professionals
- Projects / ideas
- Products
- Articles
- Categories

Search capabilities:
- Search-as-you-type suggestions
- Recent searches
- Popular searches
- City/category suggestions
- Typo tolerance
- Synonyms and aliases
- Filters and sorting
- Empty state with related categories
- Deep links to result details

Professional filters:
- Category
- City / locality
- Service offered
- Project type
- Design style
- Budget range
- Project size
- Years of experience
- Verification status
- Rating
- Availability / accepting inquiries

Project filters:
- Room / property type
- Style
- City
- Project type
- Professional
- Media type

Product filters:
- Category
- Brand
- Seller
- Price range / price on request
- Material / finish
- Availability
- City / delivery region

Sort options:
- Relevance (default)
- Recently active / updated
- Most projects
- Most reviewed
- Rating (with minimum review threshold)
- Experience
- Sponsored (clearly labelled and never disguised as organic relevance)

### Suggested ranking model

Use a configurable weighted score, not an opaque hardcoded ranking:

`score = relevance + category_match + location_match + service_match + profile_completeness + verified_bonus + portfolio_quality + review_quality + recency - quality_penalties`

Rules:
- Sponsored content must be labelled.
- Verification may increase trust but cannot override relevance.
- Do not rank solely by paid status.
- Avoid rating manipulation by applying minimum sample thresholds and fraud checks.
- Record ranking impressions and clicks for analytics.

## 5.9 Saved ideas and collections

Homeowners can:
- Save professional profiles, projects, products and articles.
- Create named collections (e.g. “Living Room”, “New Apartment”, “Kitchen Ideas”).
- Add/remove items.
- Rename or delete collections.
- Share a collection through a public/private share link if enabled.
- Open a saved project as its full project page, not just a single image.

Data model must support one saved item appearing in multiple collections if product rules permit. Deleting a collection should remove its associations, not delete the original content.

## 5.10 Enquiries, leads and communication

Lead sources:
- Professional profile inquiry
- Requirement matching
- Product quote
- Project page inquiry
- Call / WhatsApp click tracking (click event only; do not claim a completed call)
- Website contact form

Lead record:
- Lead reference
- Customer
- Recipient business / professional
- Source type and source record
- Requirement details
- Contact preference and consent snapshot
- Status
- Priority
- Assigned team member
- Notes and activity timeline
- Created / updated timestamps

Lead statuses:
`new → viewed → contacted → qualified → proposal_sent → negotiation → won / lost / spam / archived`

Professional lead actions:
- Open lead details
- Mark as viewed
- Assign to teammate
- Add internal note
- Update status
- Reply / request more details
- Call or open WhatsApp
- Set follow-up date
- Archive / report spam

Homeowner actions:
- View submitted enquiries
- See response status where supported
- Continue conversation
- Shortlist professionals
- Close or withdraw a requirement

Communication:
- In-app messaging is recommended for a full product experience.
- WhatsApp and phone are external contact channels and must be clearly identified.
- Store message delivery/read state where the chosen provider supports it.
- Add rate limits, abuse reporting, block controls and moderation escalation.
- Do not expose one professional's private lead to another professional.

## 5.11 Reviews and ratings

- Only eligible users with a valid interaction/engagement may submit a review if the platform chooses verified-engagement reviews.
- Support star rating, written review, optional media and review category.
- One review per eligible engagement unless admin policy permits an update.
- Professional can post a public response.
- Users can report reviews.
- Moderators can hide, restore or remove reviews with reason codes.
- Rating aggregation must be server-side and protected against duplicate/fraudulent submissions.
- Show review count and rating distribution; avoid presenting a score without its sample size.

## 5.12 Articles and editorial content

CMS content types:
- Article
- Guide
- News / trend
- Inspiration story
- Event (optional)

Fields:
- Title, slug, summary, body, cover media
- Author and author profile
- Category and tags
- SEO title and description
- Canonical URL
- Publish / schedule date
- Draft, review, published, archived status
- Related professionals, projects and products

Public article pages should be indexable and shareable.

## 5.13 Notifications

Channels:
- In-app
- Push (FCM/APNs)
- Email
- SMS / WhatsApp (only for opted-in and transactional/approved use cases)

Events:
- OTP
- Requirement submitted
- Requirement matched
- New lead received
- Lead status changed
- New message
- Review received / reply
- Verification update
- Content approved / rejected
- Product quote received
- Saved collection share activity (optional)
- Account/security events

Include notification preferences, quiet hours where appropriate, deduplication, retry policy and delivery logs. Separate transactional notifications from marketing campaigns.

---

## 6. Screen inventory

### 6.1 Customer app screens

1. Splash / app update check
2. Welcome / location prompt
3. Home feed
4. Explore hub
5. Global search
6. Search suggestions
7. Professional category listing
8. Professional search results
9. Professional profile
10. Project listing / inspiration feed
11. Project detail
12. Album detail
13. Video viewer
14. Product category listing
15. Product search results
16. Product detail
17. Seller profile
18. Requirement multi-step form
19. Requirement submitted confirmation
20. My requirements
21. Requirement detail / responses
22. Saved items
23. Collection detail
24. Create / edit collection
25. Notifications
26. Messages / conversation list
27. Conversation detail
28. Homeowner profile
29. Edit profile
30. My reviews
31. Settings / privacy / blocked users
32. Help / support
33. Report content modal
34. Sign in / OTP / profile completion

### 6.2 Professional screens

1. Professional sign-up
2. Business type and category
3. Business profile setup
4. Location and service areas
5. Services / styles / project types
6. Document verification
7. Profile preview
8. Professional home / overview
9. Business profile editor
10. Project list
11. Create / edit project
12. Media upload queue
13. Album list and editor
14. Video upload and editor
15. Product list
16. Create / edit product
17. Leads inbox
18. Lead detail
19. Lead activity / notes
20. Reviews and replies
21. Analytics
22. Team and permissions
23. Verification status
24. Notification settings
25. Account and business settings

### 6.3 Admin screens

1. Admin login with MFA
2. Dashboard / KPIs
3. User list and detail
4. Business list and detail
5. Verification queue
6. Verification case detail
7. Professional categories
8. Service taxonomy
9. City and locality management
10. Project moderation queue
11. Product moderation queue
12. Article CMS
13. Review moderation
14. Reports and abuse cases
15. Requirement and lead monitoring
16. Sponsored listings / campaigns
17. Banner and placement manager
18. Notification templates and logs
19. Support tickets
20. Plans and subscriptions
21. Payments / refunds (if enabled)
22. Admin users and roles
23. Audit log
24. Feature flags and platform settings

---

## 7. Visual design system and theme direction

### 7.1 Visual objective

Reproduce the reference product's *design direction* rather than its protected brand assets: premium home/lifestyle editorial, clean discovery surfaces, large photography, restrained UI chrome and clear typography.

The public website's exact computed CSS values and the mobile app's full design tokens are not publicly documented. The values below are an original, practical theme specification to implement and tune against authorised visual references/screenshots.

### 7.2 Design principles

- Photography should dominate content cards.
- Use warm neutral surfaces so interior photography remains the focus.
- Avoid heavy borders, excessive gradients, neon accents and dense dashboard styling in customer-facing screens.
- Use rounded cards and pill filters sparingly.
- Maintain generous whitespace and consistent spacing.
- Use high-contrast text and accessible touch targets.
- Keep professional dashboards more information-dense than customer discovery screens.
- Use consistent image ratios and cropping rules.

### 7.3 Suggested design tokens

| Token | Value | Usage |
|---|---|---|
| `color.background` | `#FAF9F6` | Main warm off-white background |
| `color.surface` | `#FFFFFF` | Cards, sheets and forms |
| `color.surfaceMuted` | `#F3F1EC` | Filter bars and secondary surfaces |
| `color.textPrimary` | `#242321` | Main text |
| `color.textSecondary` | `#77736D` | Metadata and descriptions |
| `color.border` | `#E9E5DE` | Subtle dividers |
| `color.accent` | `#263D35` | Deep muted green action accent |
| `color.accentSoft` | `#E8EFEA` | Selected states and soft highlights |
| `color.highlight` | `#C69B65` | Small premium highlight only |
| `color.success` | `#287A52` | Success states |
| `color.warning` | `#A96822` | Warning states |
| `color.danger` | `#B33A36` | Error / destructive actions |
| `radius.card` | `16px` | Standard cards |
| `radius.large` | `22px` | Hero / feature cards |
| `radius.control` | `10px` | Inputs and buttons |
| `radius.pill` | `999px` | Chips and filter pills |

These are starting tokens, not verified HYNT source values. Confirm exact colours, font, spacing and component geometry from approved screenshots before claiming pixel-perfect parity.

### 7.4 Typography

Recommended:
- Primary: `Inter` or `Manrope` for UI clarity.
- Editorial headings: `DM Sans` or `Manrope`.
- Use a compact type scale:
  - Display: 32–40 px
  - H1: 28–32 px
  - H2: 22–26 px
  - H3: 18–20 px
  - Body: 14–16 px
  - Caption / metadata: 11–13 px
- Use medium/semibold weights for headings; avoid excessive bold text.
- Keep line length readable on mobile and desktop.

### 7.5 Layout and component rules

- Mobile content gutters: 16–20 px.
- Desktop content max-width: 1200–1320 px.
- Card gap: 12–16 px mobile, 18–24 px desktop.
- Touch targets: minimum 44 × 44 px.
- Professional cards: cover/project image, business name, category, city, verification label, concise metadata and CTA.
- Project cards: 4:5 or 3:4 portrait image for feed; landscape 16:9 where the project image benefits from it.
- Product cards: consistent 1:1 or 4:5 image area with seller and quote action.
- Profile hero: cover image, avatar/logo, name, category, location, verification and primary CTA.
- Use skeleton loading states for image-heavy feeds.
- Use bottom sheets for mobile filters, quick actions and sign-in prompts.
- Keep CTA labels explicit: “Send Inquiry”, “Get Quotes”, “View Profile”, “Save”, “Quick Quote”.

### 7.6 Home feed structure

1. Compact top bar with logo, city/location and search.
2. Greeting / home-planning prompt.
3. Search field: “Find professionals, ideas or products”.
4. Category shortcuts.
5. Featured professionals carousel.
6. Inspiration / real homes feed.
7. Product discovery categories.
8. Recommended professionals / sponsored cards (label sponsored).
9. Editorial articles / trends.
10. Requirement CTA banner.

### 7.7 Web visual structure

- Header: logo, Professionals, Inspiration, Products, Articles, location/search and account CTA.
- Hero: concise headline, search/requirement CTA, strong original home/interior imagery.
- Search and category discovery should be visible without excessive scrolling.
- Directory pages: breadcrumb, title, result count, filter panel, cards and useful SEO copy.
- Profile pages: portfolio first, business details and services, then reviews and contact actions.
- Footer: homeowners, professionals, categories, cities, editorial, company and legal links.

---

## 8. Recommended technology stack

Use a modular monolith first. Do not start with microservices or per-feature Docker deployments. This product is media-heavy and workflow-heavy, but its first version can be delivered and maintained as a well-structured API plus background workers.

### 8.1 Frontend

| Surface | Technology |
|---|---|
| Public website + SEO pages | Next.js (React, TypeScript) |
| Admin / professional web dashboard | Next.js + React + TypeScript |
| Android + iOS app | React Native with Expo development builds |
| UI styling | Tailwind CSS for web; NativeWind or a shared token-based component system for mobile |
| Forms and validation | React Hook Form + Zod |
| Server state | TanStack Query |
| Client state | Zustand where needed |
| Navigation | Expo Router / React Navigation |
| Analytics | PostHog or an equivalent event platform |

### 8.2 Backend

- Node.js + TypeScript
- NestJS (recommended) or Fastify with strict module boundaries
- REST API under `/api/v1`
- OpenAPI/Swagger documentation
- PostgreSQL as the primary relational database
- Prisma ORM (or TypeORM if the team standardises on it)
- Redis for caching, rate limits, ephemeral state and job coordination
- BullMQ for background jobs
- Meilisearch or OpenSearch for global search; begin with PostgreSQL full-text search if initial scale is small
- S3-compatible object storage for media
- CDN for public images and video delivery

### 8.3 Infrastructure

- Docker Compose for local development only.
- Deploy web, API and workers as separate processes/containers from the same codebase.
- Managed PostgreSQL with automated backups.
- Managed Redis.
- S3-compatible storage (AWS S3, Cloudflare R2 or equivalent).
- CDN and image transformation service.
- Nginx / managed load balancer.
- CI/CD through GitHub Actions.
- Error monitoring: Sentry.
- Logs and metrics: OpenTelemetry-compatible instrumentation.
- Secrets in a managed secret store, never committed to Git.

### 8.4 External integrations

| Capability | Suggested integration |
|---|---|
| OTP SMS | MSG91, Exotel or another approved Indian provider |
| Push notifications | Firebase Cloud Messaging + APNs |
| Email | SES, Resend or Postmark |
| WhatsApp | Meta WhatsApp Business Platform through approved setup |
| Maps / geocoding | Google Maps Platform or Mappls; abstract provider behind an adapter |
| Payments (optional) | Razorpay / Cashfree |
| Analytics | PostHog / GA4 |
| Crash reporting | Sentry + Firebase Crashlytics |
| Video processing | Managed media service or FFmpeg workers |
| Search | Meilisearch / OpenSearch |

Select providers after checking current pricing, data-processing terms, template approval, regional availability and business verification requirements.

---

## 9. High-level architecture

```mermaid
flowchart TB
    C[Customer Mobile App] --> EDGE[CDN / WAF / API Gateway]
    P[Professional Mobile App] --> EDGE
    W[Public Website / SEO] --> EDGE
    D[Professional Dashboard] --> EDGE
    A[Admin Console] --> EDGE

    EDGE --> API[NestJS Modular API]

    API --> AUTH[Identity & RBAC]
    API --> PROFILE[User & Business Profiles]
    API --> DISC[Discovery & Search]
    API --> CONTENT[Projects / Albums / Media]
    API --> CATALOG[Products & Sellers]
    API --> REQ[Requirements & Matching]
    API --> LEAD[Leads & Messaging]
    API --> REVIEW[Reviews & Ratings]
    API --> CMS[Editorial CMS]
    API --> NOTIF[Notification Orchestrator]
    API --> ADMIN[Moderation & Admin]

    AUTH --> PG[(PostgreSQL)]
    PROFILE --> PG
    DISC --> PG
    CONTENT --> PG
    CATALOG --> PG
    REQ --> PG
    LEAD --> PG
    REVIEW --> PG
    CMS --> PG
    ADMIN --> PG

    API --> REDIS[(Redis)]
    API --> SEARCH[(Search Engine)]
    API --> S3[(Object Storage)]
    API --> QUEUE[BullMQ]

    QUEUE --> WORKERS[Background Workers]
    WORKERS --> S3
    WORKERS --> SEARCH
    WORKERS --> PUSH[FCM / APNs]
    WORKERS --> MSG[SMS / Email / WhatsApp]
    WORKERS --> ANALYTICS[Analytics Events]
```

### 9.1 Backend module boundaries

1. `identity` — authentication, OTP, sessions, devices, RBAC.
2. `users` — homeowner and personal account data.
3. `businesses` — professional / seller business profiles and teams.
4. `verification` — document submissions, review cases and badges.
5. `taxonomy` — categories, services, styles, project types, locations.
6. `discovery` — feed, ranking, filters and recommendations.
7. `search` — indexing, suggestions and search analytics.
8. `projects` — projects, albums, posts and videos.
9. `media` — signed uploads, transformations and media moderation.
10. `catalogue` — products, sellers and product categories.
11. `requirements` — homeowner requirement wizard and matching.
12. `leads` — inquiries, quotes, assignments and status history.
13. `messaging` — conversations, messages, attachments and reports.
14. `saved` — saved items and collections.
15. `reviews` — reviews, ratings and replies.
16. `cms` — articles, authors, pages and SEO metadata.
17. `notifications` — templates, preferences, delivery and retry.
18. `advertising` — sponsored listings, campaigns and impressions.
19. `moderation` — reports, review queues and policy actions.
20. `billing` — plans, subscriptions and payment records (optional).
21. `analytics` — events, funnels and dashboards.
22. `support` — tickets and internal notes.
23. `admin` — operational controls and audit logs.

Modules should communicate through application services and domain events. Avoid direct cross-module table writes.

---

## 10. Data model

Use UUID primary keys, `created_at`, `updated_at`, soft deletion where required, explicit status enums and foreign keys. Store money as integer minor units (paise) plus ISO currency code. Store timestamps in UTC and render in the user's timezone.

### 10.1 Identity and access

- `users`
  - id, phone_e164, phone_verified_at, email, email_verified_at
  - display_name, avatar_media_id, account_status, last_seen_at
- `user_roles`
  - user_id, role, scope_type, scope_id
- `auth_sessions`
  - user_id, refresh_token_hash, device_id, expires_at, revoked_at
- `otp_challenges`
  - phone_e164, purpose, otp_hash, expires_at, attempts, consumed_at
- `devices`
  - user_id, platform, push_token, app_version, last_active_at
- `user_preferences`
  - user_id, city_id, notification_preferences, privacy_preferences
- `consent_records`
  - user_id, consent_type, policy_version, granted_at, revoked_at, metadata

### 10.2 Businesses and teams

- `businesses`
  - id, owner_user_id, slug, display_name, business_type, primary_category_id
  - description_short, description_long, logo_media_id, cover_media_id
  - established_year, experience_years, team_size, website_url
  - verification_status, publication_status, profile_completion
- `business_categories`
  - business_id, category_id, is_primary
- `business_locations`
  - business_id, city_id, locality, postal_code, address_private
  - public_address_enabled, latitude, longitude
- `business_service_areas`
  - business_id, city_id, locality_id, radius_km, service_mode
- `business_services`
  - business_id, service_id
- `business_project_types`
  - business_id, project_type_id
- `business_styles`
  - business_id, style_id
- `business_budget_ranges`
  - business_id, budget_range_id
- `business_size_ranges`
  - business_id, size_range_id
- `business_team_members`
  - business_id, user_id, role_id, invited_by, status
- `business_hours`
  - business_id, weekday, open_time, close_time, is_closed
- `business_contact_methods`
  - business_id, method, value, visibility, enabled

### 10.3 Verification

- `verification_cases`
  - business_id, submitted_by, status, case_type, reviewer_id, decision_reason
- `verification_documents`
  - case_id, media_id, document_type, masked_reference, expiry_date
- `verification_events`
  - case_id, actor_id, old_status, new_status, note, created_at

Never store raw identity documents in a public bucket. Restrict access, encrypt at rest, define retention and deletion policies, and log every administrative view/download.

### 10.4 Projects and content

- `projects`
  - id, business_id, slug, title, description, project_type_id, city_id
  - property_type, area_min, area_max, completion_year, style_id
  - budget_range_id, visibility, moderation_status, published_at
- `project_media`
  - project_id, media_id, sort_order, caption, is_cover
- `albums`
  - id, business_id, title, description, visibility, moderation_status
- `album_items`
  - album_id, media_id, sort_order, caption
- `posts`
  - id, author_user_id, business_id, post_type, caption, visibility, status
- `post_media`
  - post_id, media_id, sort_order
- `media_assets`
  - id, owner_user_id, storage_key, media_type, mime_type, size_bytes
  - width, height, duration_ms, processing_status, moderation_status
- `media_variants`
  - media_id, variant, storage_key, width, height, format

### 10.5 Products and sellers

- `products`
  - id, seller_business_id, slug, name, description, category_id, brand
  - price_minor, currency, price_type, availability_status, moderation_status
- `product_media`
  - product_id, media_id, sort_order, is_primary
- `product_attributes`
  - product_id, attribute_key, attribute_value
- `product_service_areas`
  - product_id, city_id, delivery_or_service_status
- `product_related_projects`
  - product_id, project_id

### 10.6 Requirements and matching

- `requirements`
  - id, homeowner_user_id, reference_code, title, description
  - city_id, locality, postal_code, property_type
  - area_range_id, budget_range_id, timeline, status
  - contact_preference, consent_snapshot, submitted_at, expires_at
- `requirement_categories`
  - requirement_id, category_id
- `requirement_services`
  - requirement_id, service_id
- `requirement_styles`
  - requirement_id, style_id
- `requirement_media`
  - requirement_id, media_id
- `requirement_matches`
  - requirement_id, business_id, match_score, match_reason, status, notified_at
- `requirement_responses`
  - requirement_id, business_id, message, proposed_range, response_status

### 10.7 Leads and messaging

- `leads`
  - id, reference_code, source_type, source_id, customer_user_id
  - recipient_business_id, assigned_user_id, status, priority
  - contact_preference, consent_snapshot, last_activity_at
- `lead_events`
  - lead_id, actor_user_id, event_type, old_status, new_status, note
- `lead_notes`
  - lead_id, author_user_id, body, visibility
- `conversations`
  - id, lead_id, conversation_type, status
- `conversation_participants`
  - conversation_id, user_id, participant_role, joined_at
- `messages`
  - conversation_id, sender_user_id, body, message_type, sent_at, read_at
- `message_attachments`
  - message_id, media_id

### 10.8 Saved items and reviews

- `saved_collections`
  - id, owner_user_id, name, visibility
- `saved_items`
  - id, owner_user_id, entity_type, entity_id, created_at
- `collection_items`
  - collection_id, saved_item_id, created_at
- `reviews`
  - id, reviewer_user_id, business_id, project_id, lead_id
  - rating, title, body, status, verified_engagement
- `review_media`
  - review_id, media_id
- `review_replies`
  - review_id, business_id, author_user_id, body
- `review_reports`
  - review_id, reporter_user_id, reason, status

### 10.9 CMS, ads and operations

- `articles`, `article_authors`, `article_categories`, `article_tags`
- `content_reports`, `moderation_actions`
- `sponsored_campaigns`, `sponsored_placements`, `ad_impressions`, `ad_clicks`
- `notification_templates`, `notification_jobs`, `notification_deliveries`
- `support_tickets`, `support_messages`
- `plans`, `subscriptions`, `payment_orders`, `payment_transactions`, `refunds` (only if billing is in scope)
- `audit_logs`
- `feature_flags`
- `platform_settings`
- `analytics_events`

### 10.10 Important database indexes

- Unique: `users.phone_e164`, `businesses.slug`, `projects.slug`, `products.slug`, `requirements.reference_code`.
- Search: business name, category, city, locality, service, project title, product name and article title.
- Feed: `(publication_status, published_at DESC)`.
- Leads: `(recipient_business_id, status, last_activity_at DESC)`.
- Requirements: `(city_id, status, submitted_at DESC)`.
- Reviews: `(business_id, status, created_at DESC)`.
- Saved items: `(owner_user_id, entity_type, entity_id)` unique where appropriate.
- Add geospatial indexes for business locations and service areas if using PostGIS.

---

## 11. API design

Base path: `/api/v1`. JSON responses, consistent error envelope, request IDs, pagination cursors and validation schemas.

### 11.1 Authentication

```text
POST   /auth/otp/request
POST   /auth/otp/verify
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
PATCH  /users/me
GET    /users/me/preferences
PATCH  /users/me/preferences
```

### 11.2 Public discovery

```text
GET    /home/feed
GET    /search
GET    /search/suggestions
GET    /categories
GET    /locations/cities
GET    /professionals
GET    /professionals/:slug
GET    /professionals/:slug/projects
GET    /projects
GET    /projects/:slug
GET    /albums/:id
GET    /products
GET    /products/:slug
GET    /sellers/:slug
GET    /articles
GET    /articles/:slug
```

### 11.3 Homeowner

```text
POST   /requirements
GET    /requirements/mine
GET    /requirements/:id
PATCH  /requirements/:id
POST   /requirements/:id/submit
POST   /requirements/:id/close
GET    /requirements/:id/matches
POST   /professionals/:id/inquiries
POST   /products/:id/quote-requests
GET    /leads/mine
POST   /saved
DELETE /saved/:id
GET    /saved/collections
POST   /saved/collections
PATCH  /saved/collections/:id
DELETE /saved/collections/:id
POST   /reviews
PATCH  /reviews/:id
```

### 11.4 Professional / seller

```text
POST   /businesses
GET    /businesses/mine
GET    /businesses/:id/dashboard
PATCH  /businesses/:id
POST   /businesses/:id/verification
GET    /businesses/:id/leads
GET    /leads/:id
PATCH  /leads/:id
POST   /leads/:id/notes
POST   /leads/:id/messages
POST   /businesses/:id/projects
PATCH  /projects/:id
DELETE /projects/:id
POST   /businesses/:id/albums
POST   /businesses/:id/products
PATCH  /products/:id
GET    /businesses/:id/analytics
POST   /businesses/:id/team/invitations
PATCH  /businesses/:id/team/:memberId
```

### 11.5 Media

```text
POST   /media/upload-intents
POST   /media/:id/complete
GET    /media/:id/status
DELETE /media/:id
```

### 11.6 Admin

```text
GET    /admin/dashboard
GET    /admin/users
PATCH  /admin/users/:id/status
GET    /admin/businesses
PATCH  /admin/businesses/:id/status
GET    /admin/verification/cases
POST   /admin/verification/cases/:id/decision
GET    /admin/moderation/queue
POST   /admin/moderation/:entityType/:id/decision
CRUD   /admin/categories
CRUD   /admin/locations
CRUD   /admin/articles
CRUD   /admin/campaigns
GET    /admin/audit-logs
```

All write endpoints require authentication, authorization, validation, rate limiting and audit logging where appropriate. Do not trust client-supplied `owner_id`, role, verification status, ranking score or price totals.

---

## 12. Core workflow state machines

### 12.1 Content publication

`draft → uploaded → processing → submitted_for_review → approved → published`

Alternative terminal / recovery states:
- `processing_failed`
- `changes_requested`
- `rejected`
- `archived`
- `removed`

### 12.2 Lead

`new → viewed → contacted → qualified → proposal_sent → negotiation → won | lost`

Additional states: `spam`, `archived`, `withdrawn`.

Every transition must create a `lead_event`. Enforce allowed transitions in backend services.

### 12.3 Verification

`not_started → submitted → under_review → approved`

Alternative states: `changes_requested`, `rejected`, `suspended`, `expired`.

### 12.4 Requirement

`draft → submitted → matching → sent_to_professionals → responses_received → shortlisted → converted`

Alternative states: `closed`, `cancelled`, `expired`.

### 12.5 Product quote

`new → viewed → seller_contacted → quote_sent → accepted | declined | expired`

### 12.6 Payment (only if marketplace payments are introduced)

`created → pending → authorized → captured`

Failure / reversal: `failed`, `cancelled`, `refunded`, `partially_refunded`.

Use provider webhooks as the source of truth; verify signatures and make webhook processing idempotent.

---

## 13. Requirement matching engine

### 13.1 Eligibility filters

A professional is eligible only when:
- Business is published and not suspended.
- Business has the relevant category/service.
- Business serves the requirement city/locality or accepts remote/pan-India projects.
- Business is accepting inquiries.
- Business has not blocked the homeowner and is not blocked by the homeowner.
- Professional is not excluded by category or moderation rules.

### 13.2 Ranking

After eligibility, calculate configurable score:
- Service/category fit
- City/locality/service-radius fit
- Project-type fit
- Budget compatibility
- Project size compatibility
- Profile quality and completion
- Published portfolio relevance
- Verification level
- Review quality and count
- Recent activity and lead capacity

Do not promise a guaranteed match count. Add caps per requirement, fair distribution and frequency controls to avoid repeatedly sending every lead to the same businesses.

### 13.3 Notification and privacy

- Notify selected businesses with a limited lead preview.
- Reveal contact details only under explicit consent and platform rules.
- Record exactly which professionals received the requirement.
- Allow the homeowner to withdraw consent and close the requirement.
- Prevent duplicate delivery and duplicate lead creation.
- Give professionals a clear accept / decline / request-more-information action.

---

## 14. Search, SEO and content strategy

### 14.1 SEO routes

```text
/
 /professionals
 /interior-designers
 /interior-designers/:city
 /architects/:city
 /civil-contractors/:city
 /electricians/:city
 /carpenters/:city
 /painters/:city
 /pros/:business-slug
 /projects/:project-slug
 /products
 /products/:category
 /products/:product-slug
 /ideas
 /ideas/:slug
 /articles
 /articles/:slug
 /post-requirement
 /list-your-business
```

Use canonical URLs, XML sitemaps, robots directives, structured data where valid, metadata, Open Graph tags, breadcrumbs and server-rendered public pages.

Do not generate thousands of thin city/category pages with no useful listings. Only index pages with sufficient quality and unique content.

### 14.2 Structured data

Where eligible and accurate:
- LocalBusiness / relevant subtype
- Product
- Article
- BreadcrumbList
- AggregateRating only when review data meets platform and search-engine guidelines

Never mark up fabricated reviews, ratings, prices or business addresses.

---

## 15. Media architecture

Interior discovery is image-heavy. Treat media as a first-class subsystem.

### 15.1 Upload rules

- Signed direct-to-storage uploads; API server must not proxy large media files.
- Allow-list MIME types and validate file signatures.
- Configurable image/video size and duration limits.
- Virus/malware scanning where applicable.
- Strip EXIF GPS and sensitive metadata from public renditions.
- Generate thumbnails and responsive variants.
- Keep originals private where required.
- Use CDN cache headers and immutable versioned keys.
- Support upload retries and interrupted-upload recovery.

### 15.2 Image variants

Generate:
- `thumbnail`
- `small`
- `medium`
- `large`
- `original` (restricted if needed)

Use WebP/AVIF where supported with fallback. Preserve aspect ratio and focal point. Do not stretch interior images.

### 15.3 Video pipeline

- Upload original to private staging.
- Validate and scan.
- Generate HLS renditions and poster image.
- Store duration, dimensions and processing state.
- Publish only after processing and moderation.
- Support global mute preference, play indicators and lazy loading.

---

## 16. Admin and moderation operations

### 16.1 Dashboard KPIs

- Total registered homeowners
- Active professionals
- Pending verifications
- Published projects and media
- Product listings
- Requirements created
- Leads generated
- Lead response time
- Inquiry conversion rate
- Search-to-profile click-through
- Sponsored campaign performance
- Content reports and moderation backlog

### 16.2 Verification queue

Admin can:
- View case and submitted documents
- Compare profile claims with evidence
- Approve, reject or request additional evidence
- Set verification type and expiry
- Add internal notes
- View full decision history

### 16.3 Moderation queue

Moderate:
- Business profiles
- Project descriptions and images
- Videos
- Products and seller claims
- Reviews and replies
- Articles and comments
- User reports

Every decision must store actor, reason, timestamp, policy code and affected entity.

### 16.4 Sponsored placements

Support:
- Sponsored professional cards
- Sponsored products
- Homepage placements
- Category placements
- City/category campaign targeting
- Start/end date
- Impression and click tracking
- Budget / billing state if paid campaigns are sold
- Frequency caps

Always label sponsored content visibly. Separate organic ranking from paid placement logic.

---

## 17. Security, privacy and compliance

- OTP brute-force protection, IP/device throttling and bot detection.
- Short-lived access tokens and rotating refresh tokens.
- Secure, HttpOnly cookies for web sessions where appropriate.
- MFA for admin and privileged operators.
- RBAC and business ownership checks on every private resource.
- Object-level authorization to prevent IDOR.
- Input validation, output encoding and CSRF protection where applicable.
- SQL injection protection through parameterised queries/ORM.
- XSS protection and strict Content Security Policy.
- Rate limiting on OTP, search, inquiry, messaging and upload endpoints.
- Signed URLs for private documents and media.
- Encryption in transit and at rest.
- Secrets management and key rotation.
- Audit logs for admin and sensitive actions.
- Data export, account deletion and consent withdrawal workflows.
- Defined retention for OTPs, documents, leads, messages and logs.
- Privacy policy, terms, cookie notice, grievance contact and takedown process.
- India privacy compliance review, including the Digital Personal Data Protection Act and applicable rules as they come into force; obtain legal advice before launch.
- Do not expose homeowner home addresses or phone numbers publicly by default.
- Do not treat platform verification as a guarantee of service quality or professional licensing.

---

## 18. Performance and scalability

Initial target architecture:
- One API deployment with horizontal scaling.
- One or more worker processes.
- Managed PostgreSQL.
- Redis.
- Object storage + CDN.
- Search service when required.

Performance requirements:
- Paginated feeds and search; never return unbounded media lists.
- Lazy-load images and videos.
- Use responsive image sizes.
- Cache public category, city and profile data with invalidation.
- Use cursor pagination for feeds and leads.
- Add database connection pooling.
- Add indexes based on query plans.
- Use asynchronous processing for image/video work, notifications, indexing and analytics.
- Avoid N+1 queries.
- Use read replicas only when actual read load requires them.

Suggested initial service-level targets:
- API p95 under 500 ms for common cached/read endpoints, excluding external providers.
- Search p95 under 800 ms at expected launch scale.
- Feed first meaningful content under 2.5 seconds on a typical mobile connection.
- Background media processing and notification delivery tracked separately with retry/dead-letter queues.

These are engineering targets, not guarantees; validate with load tests and real devices.

---

## 19. Analytics and event tracking

Use a consistent event schema with `event_name`, `user_id` (nullable), `anonymous_id`, `business_id` (nullable), `session_id`, `timestamp`, `source`, `properties` and consent context.

Core events:
- `app_opened`
- `home_feed_viewed`
- `search_submitted`
- `search_result_clicked`
- `professional_profile_viewed`
- `professional_inquiry_started`
- `professional_inquiry_submitted`
- `requirement_started`
- `requirement_step_completed`
- `requirement_submitted`
- `requirement_match_created`
- `lead_received`
- `lead_viewed`
- `lead_status_changed`
- `project_viewed`
- `project_saved`
- `collection_created`
- `product_viewed`
- `product_quote_started`
- `product_quote_submitted`
- `review_submitted`
- `professional_onboarding_completed`
- `profile_published`
- `verification_submitted`
- `verification_approved`
- `media_upload_failed`
- `media_upload_completed`

Funnels:
1. Guest → signup → homeowner activation.
2. Professional signup → profile completion → first project → published profile.
3. Search → profile view → inquiry.
4. Requirement start → submission → match → professional response.
5. Product view → quote request → seller response.
6. Professional lead received → first response → won/lost.

Do not send phone numbers, private messages, documents or other sensitive personal data to analytics.

---

## 20. Repository structure

Suggested monorepo:

```text
home-platform/
├── apps/
│   ├── web/                    # Next.js public website + authenticated web
│   ├── admin/                  # Admin console (can share web app with protected routes)
│   ├── mobile/                 # React Native / Expo app
│   ├── api/                    # NestJS API
│   └── worker/                 # BullMQ workers
├── packages/
│   ├── ui-web/                 # Shared web UI
│   ├── ui-mobile/              # Shared mobile UI
│   ├── design-tokens/          # Colours, spacing, typography, radii
│   ├── api-client/             # Generated typed API client
│   ├── validation/             # Zod schemas
│   ├── types/                  # Shared domain types
│   ├── config/                 # ESLint, TypeScript, environment schemas
│   └── analytics/              # Event definitions
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   ├── scripts/
│   └── deployment/
├── docs/
│   ├── architecture.md
│   ├── api.md
│   ├── database.md
│   ├── workflows.md
│   ├── design-system.md
│   ├── security.md
│   └── runbooks/
├── .github/workflows/
├── .env.example
├── package.json
└── README.md
```

Keep one deployable API codebase with modules. Split into independently deployed services only when operational scale or team ownership justifies it.

---

## 21. Development phases

### Phase 0 — Product validation and visual reference capture

- Capture authorised screenshots of the reference app's major screens.
- Record navigation, empty states, loading states, filters and modal behaviour.
- Build a page-by-page feature matrix.
- Confirm exact MVP scope and commercial assumptions.
- Approve original brand identity and design tokens.
- Finalise category taxonomy and user roles.

**Deliverable:** Signed-off product requirements, screen inventory and design system.

### Phase 1 — Foundation

- Monorepo, CI/CD, environments and secrets.
- Authentication, OTP and user roles.
- Business profile and taxonomy.
- Media upload infrastructure.
- Admin login, roles and audit logging.
- Responsive public website shell.

**Acceptance:** A homeowner and professional can register, log in and maintain their respective basic profiles.

### Phase 2 — Professional discovery

- Public professional directory.
- Category and city pages.
- Filters, search and sorting.
- Professional profile pages.
- Portfolio projects and albums.
- Profile share links and SEO metadata.

**Acceptance:** A guest can search by category/city, inspect a professional profile and open its projects.

### Phase 3 — Homeowner engagement

- Requirement wizard.
- Requirement matching.
- Inquiry creation.
- Lead inbox and status pipeline.
- Call/WhatsApp actions with consent and click tracking.
- Saved items and collections.
- Push/in-app notifications.

**Acceptance:** A homeowner can submit a requirement, matched professionals receive leads, and both sides can see relevant status updates.

### Phase 4 — Products and editorial

- Seller profiles.
- Product categories and listings.
- Product detail and quick quote.
- Articles and author profiles.
- Global search across professionals, ideas, products and articles.
- Sponsored placement framework.

**Acceptance:** A customer can discover a product and submit a quote request to its seller.

### Phase 5 — Reviews, moderation and growth

- Review eligibility and rating aggregation.
- Business verification.
- Content moderation and reports.
- Admin analytics.
- Campaign management.
- SEO expansion and sitemap automation.
- Abuse controls and support workflows.

**Acceptance:** Admins can verify professionals, moderate user-generated content and inspect key marketplace KPIs.

### Phase 6 — Production hardening

- Load testing and database tuning.
- Security review and penetration testing.
- Backup/restore drill.
- App-store release preparation.
- Crash/error monitoring.
- Analytics and conversion validation.
- Accessibility and device testing.
- Operational runbooks.

---

## 22. MVP prioritisation

### Must-have for first public launch

- Customer OTP login
- Professional OTP login and business onboarding
- Business profile and verification workflow
- Categories, cities and service areas
- Professional directory and filters
- Public professional profile
- Project/portfolio uploads
- Requirement submission
- Matching and lead inbox
- Inquiry, call and WhatsApp actions
- Saved profiles/projects
- Admin dashboard and moderation
- Push/in-app notifications
- Responsive SEO website

### Next release

- Products and seller profiles
- Quick quote requests
- Albums and video feed
- Saved collections
- Reviews and professional replies
- Articles and author profiles
- Global search
- Sponsored listings
- Team accounts and advanced lead analytics

### Later / optional

- In-app chat with attachments
- Paid professional plans
- Paid sponsored campaigns and billing
- Booking calendar and appointment scheduling
- Marketplace checkout and payments
- Project collaboration/workspace
- Milestones, quotations and project progress
- AI-assisted recommendations and visual search

Do not build checkout, escrow, contractor payouts or full project management unless these are explicit product requirements. They materially increase compliance, operational and support complexity.

---

## 23. QA and acceptance checklist

### Authentication
- OTP expiry, retry, resend and rate limits work.
- User can resume intended action after login.
- Sessions can be revoked.
- Role switching does not leak permissions.

### Professional
- Required profile fields validate correctly.
- Business owner can manage team access.
- Verification state is server-controlled.
- Public/private contact visibility is respected.
- Profile and project slugs remain stable.

### Discovery
- Category, city, style, budget and service filters combine correctly.
- Search handles empty, typo and no-result cases.
- Sponsored listings are labelled.
- Pagination has no duplicate or missing records.

### Media
- Upload progress, retry and cancellation work.
- Invalid MIME/signature is rejected.
- Thumbnails and video renditions are generated.
- Private documents are inaccessible from public URLs.
- Deleted media is removed from derived variants and search indexes.

### Requirements and leads
- Requirement matching respects location and service eligibility.
- No duplicate lead notifications.
- Contact data is shared only with consent.
- Every lead status change is recorded.
- Homeowner can close/withdraw a requirement.

### Products
- Seller ownership is enforced.
- Price-on-request is supported.
- Quick quote creates a seller lead.
- Product moderation and availability work.

### Admin and compliance
- MFA and role restrictions work.
- All sensitive admin actions are audited.
- Moderation decisions have reason codes.
- Data export/deletion workflows are tested.
- Backups can be restored.

---

## 24. Key implementation decisions

1. **One app, role-aware experience:** Homeowners and professionals can use the same mobile app, with professional workspace navigation activated by role/business membership.
2. **One modular backend:** Start with a modular monolith, PostgreSQL and background workers. Avoid premature microservices.
3. **SEO website is essential:** Public profiles, category/city pages, projects, products and articles should be server-rendered.
4. **Media must be asynchronous:** Upload directly to object storage; process thumbnails and video in workers.
5. **Leads are a first-class domain:** Model source, recipient, consent, assignment, status and event history explicitly.
6. **Verification is granular:** Phone verification, business verification and professional credential verification are distinct.
7. **Discovery is configurable:** Keep matching and ranking weights in admin-configurable settings.
8. **Monetisation should be modular:** Sponsored placements and paid plans can be added without making core discovery dependent on payment.
9. **Privacy by default:** Homeowner contact details, private addresses and verification documents must not be public.
10. **Visual parity needs screenshot validation:** The theme tokens in this document are a strong starting direction, but exact pixel-level replication requires approved screenshots from the current app and website.

---

## 25. Reference links

- Official website: https://hynt.co.in/
- Google Play listing: https://play.google.com/store/apps/details?id=com.hynt.app
- Apple App Store listing: https://apps.apple.com/in/app/hynt-for-everything-home/id6752606030
- Public professional directory example: https://hynt.co.in/interior-designers/delhi
- Public professional profile example: https://hynt.co.in/pros/spacesbymonica-delhi-06bb4d1d
- Public project example: https://hynt.co.in/projects/home-interiors-61410e2a
- Public terms: https://hynt.co.in/terms

---

## 26. Definition of done

The product is ready for its first production release when:

- Homeowners can discover professionals, ideas and (when enabled) products.
- Professionals can onboard, publish a complete profile and portfolio, and receive/manage leads.
- Customers can submit a requirement and see the progress of their enquiries.
- Admins can verify businesses, moderate content and manage platform taxonomy.
- Public pages are responsive, indexable and shareable.
- Media upload and delivery are reliable on mobile networks.
- Role and ownership checks protect all private resources.
- Consent, privacy, reporting and account deletion flows are operational.
- Analytics capture the agreed conversion funnel.
- Monitoring, backups, incident procedures and app-store release checks are in place.

**This document is the implementation blueprint. It is not evidence of HYNT's private internal architecture, and it does not include proprietary source code, private data or copied brand assets.**
