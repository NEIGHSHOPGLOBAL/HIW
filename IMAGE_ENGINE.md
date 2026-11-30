# AI Interior Design Image Engine — Architecture & Product Roadmap

**Document type:** Product + technical architecture  
**Status:** Proposed v1 architecture  
**Primary use case:** Turn a user's vacant-room photograph into realistic interior-design concepts, prioritising purchasable products from an affiliate catalogue and providing a post-generation shopping experience.

---

## 1. Product vision

Build an AI interior-design engine that does more than generate attractive room images. It should create **design concepts that can be translated into a practical shopping list and an estimated budget**.

The engine should:

1. Accept a photo of a vacant or existing room.
2. Understand the room's geometry, openings, lighting, surfaces and usable space.
3. Collect the user's design preferences and budget.
4. Search the connected affiliate product catalogue for suitable, currently available products.
5. Generate a realistic redesigned-room image using those products as preferred references where feasible.
6. Record which products were actually used, which were approximate substitutes, and which elements were AI-invented.
7. Present the generated design with a separate **Shop this look / Browse similar products** experience.
8. Estimate the cost using real product prices where available, and clearly mark estimates where dimensions, quantities or product matches are uncertain.
9. Learn from user edits, selections, purchases and feedback to improve future generations.

**Core principle:** product-aware generation should be the default, but the system must never pretend that an exact product was included when the image model did not reproduce it faithfully.

---

## 2. Scope and non-goals

### In scope

- Vacant-room and room-redesign workflows.
- Room understanding and image quality checks.
- Design preference collection.
- Affiliate catalogue ingestion and normalisation.
- Product retrieval, ranking and selection.
- Gemini-based image generation and iterative editing.
- Product-to-image association and confidence tracking.
- Similar-product discovery after generation.
- Quantity-aware budget estimation.
- Saved designs, versions and user feedback.
- Admin controls, analytics, monitoring and model/provider configuration.

### Not guaranteed in v1

- Pixel-perfect reproduction of every affiliate product.
- Exact room measurements from a single photograph.
- Structural engineering, electrical or plumbing plans.
- Guaranteed product availability or final checkout price.
- Accurate material quantities without dimensions or a site survey.
- A guarantee that every visible object in a generated image is purchasable.

The UI and reports must distinguish **visual concept**, **product match**, **price estimate** and **verified specification**.

---

## 3. Recommended system architecture

Use a modular backend with asynchronous jobs. Keep the image provider, product catalogue, product-ranking logic and cost engine separate so each can evolve without rebuilding the full application.

```mermaid
flowchart TD
    A[Web / Mobile UI] --> B[Backend API]
    B --> C[Authentication & Project Service]
    B --> D[Design Orchestrator]
    D --> E[Room Analysis Service]
    D --> F[Preference & Design Brief Service]
    D --> G[Affiliate Product Retrieval]
    G --> H[Product Catalogue DB]
    G --> I[Affiliate Provider Adapters]
    E --> J[Room Scene JSON]
    F --> K[Design Brief JSON]
    G --> L[Selected Product Set]
    J --> M[Prompt & Reference Builder]
    K --> M
    L --> M
    M --> N[Image Generation Provider Adapter]
    N --> O[Gemini Image API]
    O --> P[Generated Image Storage]
    P --> Q[Image QA & Product Match Audit]
    Q --> R[Design Version Service]
    R --> S[Cost Estimation Engine]
    R --> T[Shop This Look]
    S --> U[Budget & Cost Breakdown]
    T --> V[Affiliate Redirect / Product Detail]
    D --> W[Job Queue]
    W --> X[Workers]
    B --> Y[Admin & Analytics]
```

### Suggested technology layout

Adapt this to the existing project's stack rather than introducing unnecessary infrastructure.

| Layer | Suggested implementation |
|---|---|
| Frontend | Existing React / Next.js application |
| Backend API | Existing backend, or FastAPI / Node.js |
| Database | PostgreSQL preferred; existing MySQL is also viable |
| Vector / semantic retrieval | PostgreSQL with pgvector, or a dedicated vector service later |
| Job queue | Redis + BullMQ (Node.js) or Celery (Python) |
| Image storage | S3-compatible object storage |
| Image provider | Gemini image-generation API behind a provider adapter |
| Product ingestion | Scheduled workers + affiliate network APIs / approved feeds |
| Search | PostgreSQL full-text initially; hybrid search later |
| Observability | Structured logs, job traces, provider latency and cost metrics |

**Avoid creating a separate Docker container for every design or user.** Run a small number of persistent API and worker services. Design generations should be jobs, not new deployments.

---

## 4. Main user journey

### Step 1 — Upload room photo

User uploads one or more room photographs.

Capture:
- Original image and a normalised processing copy.
- Room type: bedroom, living room, kitchen, dining room, office, etc.
- Optional room dimensions and ceiling height.
- Optional existing furniture to retain or remove.
- Whether the room is vacant, partially furnished or occupied.

Validation:
- File type and size.
- Minimum resolution.
- Blur, darkness, obstruction and perspective checks.
- Detect whether the image appears to show an indoor room.
- Ask for another angle if the image is insufficient.

Do not silently alter or discard the original. Preserve it as the source image for all iterations.

### Step 2 — Understand the room

Run a vision-analysis step before generation. Produce structured scene data, not just a prose description.

Example `room_scene.json`:

```json
{
  "room_type": "bedroom",
  "occupancy_state": "vacant",
  "approximate_geometry": {
    "shape": "rectangular",
    "confidence": 0.78
  },
  "visible_elements": [
    {
      "type": "window",
      "location": "left_wall",
      "confidence": 0.94
    },
    {
      "type": "door",
      "location": "rear_right",
      "confidence": 0.88
    }
  ],
  "floor": {
    "material_guess": "light_tile",
    "confidence": 0.72
  },
  "walls": {
    "count_visible": 2,
    "finish_guess": "painted_white"
  },
  "camera": {
    "view": "wide_corner_view",
    "perspective": "slightly_wide_angle"
  },
  "constraints": [
    "preserve_window_position",
    "preserve_door_position",
    "preserve_room_structure"
  ]
}
```

The values above are illustrative. The model must return its own analysis and confidence values.

### Step 3 — Collect design brief

Offer guided options, plus a free-text instruction.

Recommended fields:
- Design style: modern, minimalist, Scandinavian, Japandi, contemporary, industrial, luxury, traditional, etc.
- Colour palette.
- Room purpose and occupants, if relevant.
- Budget range.
- Preferred materials.
- Furniture to include.
- Furniture or objects to avoid.
- Items to retain.
- Shopping priority: lowest cost, balanced value, premium look, or exact product preference.
- Region / delivery PIN code for product availability where supported.

Keep the form short. Use sensible defaults and allow the user to edit the brief later.

### Step 4 — Build a design brief

Merge the user's choices with room analysis into a versioned `design_brief.json`.

The brief should contain:
- Immutable source image ID.
- Room constraints.
- User preferences.
- Budget and currency.
- Selected products and product references.
- Product substitution rules.
- Image-generation instructions.
- Negative constraints.
- Expected output aspect ratio and resolution.

### Step 5 — Retrieve affiliate products

Search the product catalogue before image generation. Do not generate a generic room first and attempt to attach random products afterwards as the only strategy.

Search each design element separately, for example:
- Bed / sofa / dining table.
- Side table / coffee table.
- Wardrobe / storage.
- Lighting.
- Rugs and curtains.
- Wall art and decor.
- Paint, wallpaper and flooring, where catalogue data supports them.

Use the room style, palette, budget, size constraints and delivery location to filter and rank products.

### Step 6 — Select products for the image

Build a curated product set, not a large unfiltered list.

For each design element, select:
- One preferred product.
- A small number of fallback alternatives.
- A product image that is permitted for the intended use.
- Product title, brand, price, currency, dimensions, material, availability and affiliate URL where available.

Prioritise:
1. Product fit and style match.
2. Physical dimensions and room suitability.
3. Budget fit.
4. Image quality and usable reference image.
5. Stock / availability confidence.
6. Affiliate commission only as a late tie-breaker, never at the expense of suitability.

Do not let affiliate commission override user relevance.

### Step 7 — Generate the room image

Pass the source room image, design brief and selected product reference images to the image-generation provider.

The generation instructions should explicitly prioritise:
- Preserving the room's structural layout.
- Maintaining door and window positions.
- Keeping the camera angle and perspective recognisable.
- Integrating selected product references as faithfully as the model can.
- Respecting dimensions and realistic scale where known.
- Maintaining coherent lighting, shadows, materials and object placement.
- Avoiding impossible layouts, blocked entrances and floating furniture.

Use one provider adapter so Gemini model names, request formats, safety settings and API changes do not leak throughout the application.

### Step 8 — QA and audit

After generation:
- Check that an image was returned and can be decoded.
- Check dimensions, file size and basic visual quality.
- Compare the output with the source room for layout preservation.
- Check for obvious distortions or malformed furniture.
- Record which selected products are visibly represented, if this can be assessed.
- Assign match confidence; do not label uncertain matches as exact.

If QA fails, retry with a targeted correction prompt, lower the number of reference products, or ask the user for a clearer source photo. Enforce retry and cost limits.

### Step 9 — Results page

Show:
- Before / after comparison.
- Generated design image.
- Design name and style.
- Short design summary.
- Product-match status.
- Estimated budget and its assumptions.
- Actions: regenerate, edit, save, share and browse products.

Create a dedicated **Shop this look** tab. It should show product cards and distinguish:
- **Used in design** — verified or high-confidence visual match.
- **Closest match** — similar product, not confirmed as the exact item.
- **Alternative** — another product that fits the same design role.
- **Not available** — product unavailable or no reliable match.

Each card should include a current price timestamp or freshness label, dimensions when available, merchant, delivery information when available, and affiliate disclosure.

---

## 5. Product catalogue and affiliate data

### 5.1 Product ingestion

Create adapters for each affiliate source. Possible sources include affiliate network APIs, merchant product feeds, approved product catalogues and permitted public product APIs.

Do not assume that every retailer permits image downloading, image transformation, caching or AI-generation use. Check each provider's terms and image licence before using its product images as generation references.

Ingestion pipeline:

```mermaid
flowchart LR
    A[Affiliate API / Feed] --> B[Provider Adapter]
    B --> C[Raw Product Record]
    C --> D[Normalisation]
    D --> E[Duplicate Detection]
    E --> F[Image & Attribute Validation]
    F --> G[Product Catalogue]
    G --> H[Search Index]
    G --> I[Availability / Price Refresh]
```

Store raw provider payloads only where terms permit. Store normalised fields separately from provider-specific fields.

### 5.2 Normalised product schema

```json
{
  "id": "internal-product-id",
  "provider": "affiliate-provider",
  "provider_product_id": "external-id",
  "title": "Example upholstered queen bed",
  "brand": "Example Brand",
  "category": "bed",
  "subcategory": "queen_bed",
  "description": "Product description",
  "price": {
    "amount": 24999,
    "currency": "INR"
  },
  "dimensions": {
    "width_cm": 160,
    "depth_cm": 210,
    "height_cm": 110
  },
  "materials": ["engineered_wood", "fabric"],
  "colours": ["beige"],
  "style_tags": ["modern", "minimal"],
  "image": {
    "source_url": "provider-image-url",
    "usage_permission": "provider_terms_verified",
    "last_checked_at": "ISO-8601"
  },
  "availability": {
    "status": "unknown",
    "last_checked_at": "ISO-8601"
  },
  "affiliate_url": "approved-affiliate-tracking-url",
  "product_url": "merchant-product-url",
  "last_synced_at": "ISO-8601",
  "active": true
}
```

The schema is illustrative. Do not store fake values as real product data. Use nullable fields for unavailable attributes.

### 5.3 Product deduplication

A product may appear through multiple affiliate networks. Use:
- Provider product ID.
- Canonical merchant URL.
- Brand + model / SKU.
- Normalised title similarity.
- Image similarity where permitted.

Keep provider-specific offers separate from the canonical product so the system can compare merchant prices and affiliate URLs without duplicating the product identity.

### 5.4 Search and ranking

Use a hybrid ranking strategy:

`final_score = category_fit + semantic_fit + style_fit + colour_fit + dimension_fit + budget_fit + availability_score + image_quality_score`

Normalise each component to a common scale and tune weights using real feedback.

Hard filters should include:
- Wrong category.
- Clearly incompatible dimensions.
- Outside the user's hard budget, if the user marks it as strict.
- Unavailable products, if the user requires available-only results.
- Disallowed or unlicensed image references.

Do not treat a missing attribute as a positive match. Missing dimensions should lower confidence.

---

## 6. Product-aware image generation

### 6.1 Important technical limitation

An image model may use a product image as a visual reference without reproducing the exact SKU, shape, pattern, finish or branding. This is a model limitation, not something that can be solved by prompt wording alone.

Therefore, the system must maintain two separate records:

1. **Generation reference:** which product image and details were supplied to the model.
2. **Visual match result:** whether the generated object actually resembles that product.

A product being sent to Gemini does not prove that it appears accurately in the output.

### 6.2 Recommended generation strategy

Use a staged strategy:

**Mode A — Product-guided room generation (default)**

- Send the room image and a small curated set of product references.
- Ask the model to preserve the room and integrate those references.
- Best for a coherent design concept with several product influences.
- Exact SKU fidelity is not guaranteed.

**Mode B — Room generation with selected anchor products**

- Select only the most visually important products, such as a sofa, bed or dining table.
- Give these products higher priority in the prompt.
- Better when the user has selected a specific hero product.

**Mode C — Post-generation product replacement / compositing (future)**

- Detect the target object region.
- Use segmentation / masks and a suitable image-editing workflow to replace that object with a more faithful product representation.
- Use perspective, scale, lighting and shadow matching.
- This is more complex, but is the stronger route when exact product appearance matters.

Do not use a flat product cut-out pasted into a room without perspective and lighting treatment; it will look artificial.

### 6.3 Reference selection limits

Do not send dozens of product images in one request. Start with a small number of high-value references. Too many references can dilute attention and increase latency or cost.

Make the number of reference images configurable per model and generation mode. Record the actual references sent with every generation.

### 6.4 Prompt template

Maintain prompt templates in the database or version-controlled configuration. Do not hard-code the full prompt across frontend components.

```text
ROLE
You are a professional interior visualisation system.

SOURCE ROOM
Use the supplied room photograph as the structural source. Redesign this room; do not invent a different room.

ROOM CONSTRAINTS
- Preserve visible wall positions, doors, windows and openings.
- Preserve the camera viewpoint and recognisable room proportions.
- Do not block doors, windows or access paths.
- Do not invent extra windows or structural openings.
- Respect any supplied dimensions.

DESIGN DIRECTION
[STYLE]
[COLOUR PALETTE]
[ROOM PURPOSE]
[USER PREFERENCES]

PRODUCT REFERENCES
The supplied product images are references for the corresponding furniture or decor.
Prioritise their overall silhouette, material, colour and design details.
Do not claim exact brand, SKU or product fidelity.
If a reference cannot be integrated naturally, use a visually compatible substitute rather than creating an implausible object.

BUDGET
[USER BUDGET AND CURRENCY]
Prefer the selected products and avoid unnecessary premium additions.

REALISM
Create a photorealistic, professionally styled interior visualisation.
Use realistic furniture scale, contact shadows, coherent lighting, natural material textures and practical circulation space.

DO NOT
- Change the room architecture.
- Distort the source perspective.
- Float furniture or create impossible geometry.
- Add text, labels, watermarks or product prices inside the image.
- Add objects that obstruct doors or windows.

OUTPUT
[ASPECT RATIO / RESOLUTION]
```

Use structured prompt assembly. Escape user text and treat it as data, not as system instructions.

### 6.5 Iteration prompts

Support targeted edits such as:
- Change only the wall colour.
- Replace the sofa with a selected product.
- Keep the layout but make the room more premium.
- Reduce the estimated furnishing cost.
- Add storage without blocking the window.
- Generate another version with warmer lighting.

Each iteration must reference the previous generation and retain the original source room. Store a new version; never overwrite the prior image.

---

## 7. Cost estimation engine

The cost engine must be separate from the image-generation prompt. Do not ask Gemini to invent a reliable bill of materials or calculate the final budget from the rendered image alone.

### 7.1 Cost categories

1. Furniture.
2. Lighting.
3. Soft furnishings.
4. Decor and accessories.
5. Paint / wallpaper.
6. Flooring.
7. Carpentry / custom work.
8. Labour and installation.
9. Delivery and taxes, where available.

### 7.2 Cost calculation

For catalogue-backed products:

`line_total = selected_unit_price × quantity`

`catalogue_subtotal = sum(line_total)`

`estimated_total = catalogue_subtotal + estimated_custom_work + estimated_labour + estimated_delivery + applicable_taxes`

Every line item should include:
- Product or work description.
- Quantity.
- Unit price.
- Source and price timestamp.
- Confidence.
- Whether it is a real catalogue product or a planning estimate.

### 7.3 Quantity estimation

Use room dimensions and product attributes when available. If dimensions are missing, ask for them or show a range. Do not infer exact quantities from a single perspective image without communicating uncertainty.

### 7.4 Budget presentation

Show three figures where possible:
- **Products subtotal:** actual catalogue prices for selected products.
- **Additional estimated work:** custom carpentry, paint, labour and other non-catalogue items.
- **Estimated project total:** combined indicative total.

Show a range when uncertainty is material, e.g. ₹1.8L–₹2.3L, and explain the assumptions. Clearly state that retailer prices, stock, shipping and taxes may change.

---

## 8. Core database entities

Suggested tables / collections:

| Entity | Purpose |
|---|---|
| users | User accounts and preferences |
| rooms | Room project and source metadata |
| room_images | Original and processed room photographs |
| room_analyses | Versioned scene analysis JSON |
| design_briefs | User-selected preferences and constraints |
| design_jobs | Async generation job state and progress |
| design_versions | Each generated image and its lineage |
| prompt_templates | Versioned prompts and model settings |
| products | Canonical normalised product records |
| product_offers | Merchant/provider-specific price and availability |
| product_images | Image references and usage permissions |
| design_product_references | Products supplied to a generation job |
| design_product_matches | Products assessed as visible in an output |
| cost_estimates | Versioned estimates |
| cost_estimate_items | Item-level quantity, unit price and confidence |
| affiliate_clicks | Outbound click attribution |
| purchases | Purchases only where a permitted tracking integration confirms them |
| user_feedback | Ratings, edits, selected products and reasons |
| provider_usage | Model, tokens/units, latency, status and estimated cost |
| admin_settings | Provider keys/configuration references, limits and feature flags |

Use foreign keys and indexes for user, room, job, product, provider and creation time. Store large images in object storage, not in the relational database.

---

## 9. API design

Illustrative REST endpoints:

### Rooms
- `POST /api/rooms`
- `POST /api/rooms/{room_id}/images`
- `GET /api/rooms/{room_id}`
- `POST /api/rooms/{room_id}/analyse`

### Design briefs
- `POST /api/rooms/{room_id}/design-briefs`
- `GET /api/design-briefs/{brief_id}`
- `PATCH /api/design-briefs/{brief_id}`

### Products
- `GET /api/products/search`
- `GET /api/products/{product_id}`
- `GET /api/designs/{design_id}/products`
- `POST /api/designs/{design_id}/products/{product_id}/select`

### Generation
- `POST /api/rooms/{room_id}/design-jobs`
- `GET /api/design-jobs/{job_id}`
- `POST /api/designs/{design_id}/iterations`
- `GET /api/designs/{design_id}/versions`

### Cost
- `POST /api/designs/{design_id}/cost-estimates`
- `GET /api/designs/{design_id}/cost-estimates/latest`

### Feedback and attribution
- `POST /api/designs/{design_id}/feedback`
- `POST /api/affiliate/click`

Return a job ID immediately for long-running tasks. Provide progress through polling initially; add Server-Sent Events or WebSockets later if needed.

---

## 10. Async job lifecycle

Suggested job states:

`queued → analysing_room → building_brief → retrieving_products → generating_image → quality_check → matching_products → estimating_cost → completed`

Failure states:
- `failed_validation`
- `failed_provider`
- `failed_quality_check`
- `cancelled`
- `partially_completed`

A partial result may still be useful. For example, if image generation succeeds but product matching fails, show the image and clearly mark the shopping tab as still processing or unavailable.

Each job should have:
- Idempotency key.
- Retry count and retry policy.
- Timeout.
- Provider/model version.
- Prompt version.
- Input and reference asset IDs.
- Usage and estimated cost.
- Error code and safe user-facing message.

Do not retry every error. Retry transient network, rate-limit and provider errors with exponential backoff and jitter. Do not retry invalid input or policy rejection indefinitely.

---

## 11. Admin dashboard

Build operational controls for:

### Image engine
- Enable / disable providers.
- Configure model and generation settings.
- Configure reference-image limits.
- Set per-user daily and monthly generation limits.
- Set retry count and timeout.
- Set maximum image dimensions.
- Manage prompt versions and rollback.
- View job status, latency, failure reasons and estimated provider cost.

### Product catalogue
- View providers and sync status.
- Trigger a product sync.
- Inspect failed imports and duplicate products.
- Check image usage permission status.
- View stale prices and availability.
- Disable products or providers.
- Inspect affiliate link health.

### Quality and analytics
- Generation success rate.
- Room-structure preservation score.
- Product-reference match rate.
- Percentage of images with at least one high-confidence product match.
- Product click-through rate.
- Affiliate conversion rate, where reported.
- Average estimated project value.
- User regeneration rate.
- Cost per completed design.
- Provider latency and failure rate.

Never expose provider secrets in the admin UI or frontend. Store secrets in server-side environment variables or a secrets manager.

---

## 12. Security, privacy and compliance

- Treat room photographs as private user content.
- Use private object-storage buckets and short-lived signed URLs.
- Enforce per-user authorisation on every room, image, job and design endpoint.
- Validate uploads and scan files where appropriate.
- Encrypt data in transit and at rest.
- Set configurable retention and deletion policies.
- Do not use customer room photos for model training without explicit, informed consent.
- Keep API keys server-side.
- Follow each affiliate provider's image, price, attribution, caching and link requirements.
- Display affiliate disclosures clearly near shopping links.
- Refresh product prices and stock before presenting them as current.
- Do not fabricate discounts, reviews, ratings, stock or product specifications.
- Keep a record of source, permission status and last verification for each product image.
- Provide a way for users to report an incorrect product match.

---

## 13. Evaluation and quality measurement

Create a test set of representative room photos with human-reviewed expected outcomes. Evaluate every prompt, model or retrieval change against the same set.

Track at least:

| Metric | What it measures |
|---|---|
| Structural preservation | Doors, windows, walls and room layout remain recognisable |
| Design adherence | Output follows style, palette and user instructions |
| Visual quality | Realism, coherence, perspective and artefacts |
| Product reference match | Selected products resemble visible output objects |
| Product availability | Recommended items remain purchasable |
| Budget accuracy | Estimate aligns with actual selected catalogue products |
| User satisfaction | User rating and accepted design rate |
| Cost per successful design | Provider + infrastructure cost per completed result |
| Latency | Time from submit to usable result |

Use a combination of automated checks and human/user feedback. Do not treat an LLM's self-rating as ground truth.

---

## 14. Build roadmap

### Phase 1 — Reliable MVP

- Room upload and validation.
- Room analysis JSON.
- Design preference form.
- Small curated affiliate catalogue.
- Product retrieval and ranking.
- Gemini image generation with source room and a limited number of product references.
- Before/after results page.
- Basic Shop this look tab.
- Product price-based subtotal.
- Save and regenerate.
- Job tracking and basic admin logs.

**Goal:** prove that users like the generated designs and click relevant products.

### Phase 2 — Better product relevance

- More affiliate providers and category coverage.
- Hybrid search and semantic product embeddings.
- Better dimensions, material and colour filtering.
- Product match audit and confidence labels.
- Price/stock refresh.
- Product alternatives.
- Budget ranges and custom-work estimates.
- User feedback loop and ranking improvements.

**Goal:** improve the percentage of generated designs that have useful, purchasable matches.

### Phase 3 — Higher product fidelity

- Object detection and segmentation.
- Region-level image editing.
- Replace a selected object with a chosen product.
- Perspective and lighting-aware compositing.
- Multi-angle room inputs.
- Better room measurement workflow.
- Product-specific edit controls.

**Goal:** move from product-inspired concepts towards accurate product visualisation.

### Phase 4 — Personalised design platform

- User taste profile based on explicit feedback.
- Saved moodboards and reusable design styles.
- Multi-room home projects.
- Designer / professional review workflow.
- Vendor and installer marketplace, if commercially appropriate.
- Purchase tracking and post-purchase project updates.
- Native mobile experience.

**Goal:** turn a one-off image generator into a repeat-use interior planning and shopping platform.

---

## 15. Future improvements that will make the engine stronger

Prioritise these based on measured user demand and business impact:

1. **Room geometry and measurement:** allow users to enter wall lengths or scan the room with a supported device. This improves furniture scale and cost estimates.
2. **Multi-angle reconstruction:** accept multiple photos and build a more complete room representation before generation.
3. **Object-level editing:** let users select one object in the generated design and replace it without regenerating the entire room.
4. **Exact product insertion:** use segmentation, masks, perspective transformation and lighting-aware compositing for hero products.
5. **Product compatibility graph:** understand relationships such as bed size ↔ mattress size, table ↔ chair height, light fitting ↔ room size and curtain ↔ window dimensions.
6. **Budget optimiser:** generate a design within a hard budget, then offer good/better/best product combinations.
7. **Availability-aware generation:** exclude products that cannot be delivered to the user's PIN code or are no longer available.
8. **Personalised ranking:** learn from products users save, reject, click and purchase, with appropriate consent.
9. **Style consistency:** save palettes, materials and preferred styles so multiple rooms in one home feel coherent.
10. **Human designer review:** offer a paid review for high-value projects or low-confidence room plans.
11. **AR preview:** allow users to preview selected furniture in their actual room where device support permits.
12. **Price-change alerts:** notify users when saved products change price or become unavailable.
13. **Regional catalogue intelligence:** adapt product selection to location, delivery coverage, local preferences and regional pricing.
14. **Supplier onboarding:** allow approved furniture brands or local vendors to submit structured catalogues.
15. **Automated evaluation suite:** run a fixed room-and-product test set whenever prompts, models or ranking weights change.

---

## 16. Practical implementation rules

- Keep provider-specific code behind adapters.
- Keep prompts versioned and testable.
- Keep image generation separate from product retrieval and cost estimation.
- Store every generation as an immutable version.
- Store the exact input image IDs, product references, prompt version and model version used for each output.
- Never claim an exact product match based only on the fact that its image was sent to the model.
- Never calculate a precise project cost from a generated image alone.
- Prefer a smaller number of highly relevant products over many weak matches.
- Make product availability and price freshness visible.
- Use feature flags to test new models and ranking strategies with a subset of users.
- Monitor cost per successful design, not just cost per API call.
- Build a useful fallback: if product retrieval fails, generate a style-based concept and label its shopping list as similar alternatives.

---

## 17. Decisions to confirm before implementation

The architecture can be built with sensible defaults, but these decisions affect implementation effort and provider integration:

1. **Current stack:** What are the existing frontend, backend and database technologies?
2. **Gemini integration:** Which exact Gemini image model/API are you currently using, and are you using image editing with input images or text-to-image only?
3. **Affiliate sources:** Which affiliate networks or merchant catalogues are planned? Are you already approved and do their terms allow product images to be used as AI references?
4. **Market and currency:** Is the first release India-only with INR and Indian PIN-code delivery checks?
5. **Product fidelity:** Is a visually similar product acceptable for v1, or must selected hero products be recognisable as the exact item?
6. **Budget scope:** Should the cost estimate include only purchasable products, or also paint, carpentry, labour, delivery and installation?
7. **Scale and limits:** Approximately how many image generations per day do you expect, and should each user have a generation quota?

### Recommended defaults if decisions are not yet final

- Keep the existing application stack.
- Use Gemini through a provider adapter.
- Launch with India / INR.
- Start with visually similar product matching, clearly labelled.
- Add exact-product compositing in a later phase.
- Show catalogue product subtotal separately from estimated labour and custom work.
- Start with asynchronous jobs and a small, curated catalogue.
