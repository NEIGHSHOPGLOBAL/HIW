# AI Design Studio Execution Flow

> This document describes the current implementation of the AI Design Studio image-generation flow in Home Interiors World.

## 1. User journey

```mermaid
flowchart TD
  A[AI Design Studio overview] --> B[Upload room photo or choose sample]
  B --> C[POST /api/uploads]
  C --> D[Room photo Asset created]
  D --> E[Choose room type]
  E --> F[Choose design style]
  F --> G[Choose preferences]
  G --> H[Optional floor-plan upload]
  H --> I[Review request]
  I --> J[POST /api/design-jobs]
  J --> K[Queued job]
  K --> L[Progress screen polls every 3 seconds]
  L --> M{Job status}
  M -->|queued / processing| L
  M -->|completed| N[Show generated design concepts]
  M -->|failed| O[Show error and Try Again]
  N --> P[Open design details / shopping list]
  N --> Q[Regenerate one design variant]
  Q --> R[POST regenerate endpoint]
  R --> N
```

## 2. Frontend screens

The flow is implemented in:

| Screen | File | Responsibility |
|---|---|---|
| Overview | `resources/views/src/views/AIDesignStudioOverviewView.js` | Upload a user photo or upload one of the sample room images |
| Room selection | `resources/views/src/views/AIDesignStudioStartView.js` | Select `living`, `bedroom`, `kitchen`, `office`, `bathroom`, `dining`, `outdoor`, or `other` |
| Style selection | `resources/views/src/views/AIDesignStudioStyleView.js` | Select one of the supported styles |
| Preferences | `resources/views/src/views/AIDesignStudioPreferencesView.js` | Select palette, materials, mood, budget, layout, notes and optional floor plan |
| Review | `resources/views/src/views/AIDesignStudioReviewView.js` | Display the complete request and submit generation |
| Progress | `resources/views/src/views/AIDesignStudioProgressView.js` | Poll the job and show progress tips |
| Results | `resources/views/src/views/AIDesignStudioResultsView.js` | Display concepts, generate another batch and open the playground |

The wizard carries one flat parameter object through React Navigation params. It is converted to the backend contract by:

```text
resources/views/src/controllers/useAIDesignStudioController.js
  buildDesignJobPayload()
```

## 3. Step 1 — upload the source image

### User actions

The user can:

1. Select a local `jpg`, `png` or `webp` file.
2. Select a bundled sample room.

The client uses `uploadAsset()` from:

```text
resources/views/src/services/aiDesignStudioApi.js
```

It sends multipart form data:

```text
POST /api/uploads
Content-Type: multipart/form-data

file = image file/blob
type = room_photo
```

### Backend upload flow

1. `identifyRequester` resolves:
   - authenticated `userId`, when a valid Bearer token exists;
   - otherwise `sessionId` from `X-Session-Id`, query string or body.
2. Multer validates the MIME type and file size.
3. The file is written to:

```text
public/uploads/<asset-id>.<extension>
```

4. `UploadService` reads optional image dimensions.
5. An `Asset` row is persisted.
6. The API returns:

```json
{
  "assetId": "ast_...",
  "type": "room_photo",
  "url": "http://localhost:3000/uploads/ast_....jpg",
  "mimeType": "image/jpeg",
  "width": 1600,
  "height": 1200,
  "bytes": 245000
}
```

The returned `assetId` becomes `roomPhotoAssetId` for the design job.

## 4. Step 2 — collect design inputs

The wizard collects:

```json
{
  "roomType": "living",
  "roomTypeOther": null,
  "styleId": "modern",
  "preferences": {
    "colourPalettes": ["neutral", "warm"],
    "customColorHex": "#C8A27A",
    "materials": ["wood", "fabric"],
    "mood": "calm",
    "budget": "premium",
    "layout": "keep",
    "notes": "Keep the existing sofa"
  },
  "roomMapAssetId": "ast_...",
  "options": {
    "conceptCount": 4
  }
}
```

The floor plan is optional. When provided, it is uploaded using the same upload endpoint with:

```text
type = room_map
```

## 5. Step 3 — create the design job

On the Review screen, `buildDesignJobPayload()` adds the anonymous session ID and submits:

```text
POST /api/design-jobs
```

Example request:

```json
{
  "roomPhotoAssetId": "ast_room_photo",
  "roomMapAssetId": "ast_room_map",
  "roomType": "living",
  "styleId": "modern",
  "preferences": {
    "colourPalettes": ["neutral"],
    "materials": ["wood", "fabric"],
    "mood": "calm",
    "budget": "mid",
    "layout": "suggest",
    "notes": ""
  },
  "options": {
    "conceptCount": 4
  },
  "sessionId": "uuid-session-id"
}
```

Before creating the job, the request validator checks:

- room photo asset ID exists in the request;
- room type and style are supported;
- `other` has a custom room label;
- at least one palette and material are selected;
- mood, budget and layout are valid;
- custom colour is a six-digit hex value;
- concept count is between 1 and 4;
- anonymous requests include a valid UUID session ID.

`DesignJobService.createJob()` then:

1. Loads and validates the room photo asset.
2. Loads and validates the optional map asset.
3. Creates a `design_jobs` row with status `queued` and progress `0`.
4. Starts `processJob(job.id)` with `setImmediate()`.
5. Immediately returns the job ID to the frontend.

The API response is approximately:

```json
{
  "jobId": "job_...",
  "status": "queued",
  "progress": 0,
  "estimatedSeconds": 60
}
```

## 6. Worker execution

The current worker is an in-process Node task started with `setImmediate()`. It is not a separate queue worker.

### 6.1 Initialize job

The worker changes the job to:

```text
status = processing
progress = 10
```

It then loads the source assets and converts their public URLs back into local disk paths.

### 6.2 Analyze the room with Gemini

`GeminiService.analyze()` sends the room photo and optional floor plan to:

```text
POST https://generativelanguage.googleapis.com/v1beta/models/<GEMINI_MODEL>:generateContent
```

Authentication uses:

```text
X-goog-api-key: <GEMINI_API_KEY>
```

The analysis request asks Gemini to return JSON containing:

```json
{
  "roomStructure": {
    "openings": [],
    "windows": [],
    "fixedElements": []
  },
  "concepts": [
    {
      "title": "string",
      "badge": "string",
      "description": "string",
      "colors": ["#000000"],
      "imagePrompt": "string",
      "shoppingList": [
        {
          "category": "sofa",
          "itemName": "string",
          "material": "fabric",
          "description": "string",
          "estimatedPriceINR": 85000
        }
      ]
    }
  ]
}
```

The response is normalized before use:

- concepts are limited to the requested count;
- missing titles/descriptions/prompts receive safe defaults;
- colours are normalized;
- shopping-list categories and values are normalized;
- room structure is normalized.

The normalized room structure is saved on the job and progress moves to `35`.

### 6.3 Match catalogue products

For each Gemini concept, `ProductMatchService.buildShoppingList()`:

1. Loads active products from both catalogues:
   - `products`;
   - `furniture_products`.
2. Matches suggested items by category and aliases.
3. Scores material, colour, style, text and price similarity.
4. Keeps unmatched AI items instead of silently removing them.
5. Builds an itemized cost estimate.

Up to three matched, locally available product images are selected as generation references. At most one reference is selected per category.

Important distinction:

- A catalogue match is a text/category match.
- It is not proof that the exact product appears in the generated image.
- The stored `product_references` array records the references used during generation.

### 6.4 Generate one image per concept

`GeminiService.generateImage()` sends:

1. The original room photo.
2. The optional floor plan.
3. Up to three product-reference images.
4. A text prompt containing:
   - room type;
   - user style;
   - palette/material/mood/budget/layout;
   - Gemini's concept description;
   - structural room analysis;
   - fixed-room-fixture constraints.

The prompt explicitly instructs Gemini to:

- keep the same room identity;
- preserve real architecture, windows and proportions;
- keep room-defining fixtures;
- change furniture, materials, colours and decor according to the concept;
- return a photorealistic interior render.

The image model is configured by:

```text
GEMINI_IMAGE_MODEL
```

The low-level client requests `responseModalities: ['IMAGE']` and extracts the first `inlineData` image returned by Gemini.

### 6.5 Persist the generated image

For each generated concept:

1. A design ID is generated.
2. The base64 image is decoded.
3. The image is written to:

```text
public/designs/<design-id>.png
```

or the extension matching the returned MIME type.

4. An `Asset` row is created with `type = design`.
5. A `designs` row is assembled with:
   - title;
   - badge;
   - description;
   - generated image asset ID;
   - colours;
   - matched shopping list;
   - product references;
   - cost estimate.
6. Progress changes from `35` to `95` across the concepts.

After all concepts are complete:

```text
status = completed
progress = 100
completed_at = current timestamp
```

## 7. Progress polling

The Progress screen calls:

```text
GET /api/design-jobs/:jobId
```

every three seconds.

### Active response

```json
{
  "jobId": "job_...",
  "status": "processing",
  "progress": 55,
  "estimatedSecondsRemaining": 27
}
```

### Completed response

The completed response includes:

```json
{
  "jobId": "job_...",
  "status": "completed",
  "progress": 100,
  "requestSummary": {
    "roomType": "living",
    "styleId": "modern",
    "preferences": {}
  },
  "designs": [
    {
      "id": "des_...",
      "title": "Warm Modern Living",
      "badge": "Modern",
      "description": "…",
      "imageUrl": "http://localhost:3000/designs/des_....png",
      "colors": [],
      "shoppingList": [],
      "productReferences": [],
      "costEstimate": {},
      "isFavourite": false
    }
  ]
}
```

The frontend stores the job ID in `localStorage` under:

```text
hiw_my_jobs
```

Then it replaces the Progress screen with Results.

## 8. Results and generated-image actions

The Results screen:

- displays all returned concepts;
- shows the original uploaded room thumbnail;
- opens a design detail view;
- opens the playground/regeneration modal;
- can start another four-concept batch with the same request payload.

The generated image URL points to the Express static `public` directory.

## 9. Single-design regeneration

Regeneration is non-destructive. It does not replace the original row.

```text
POST /api/design-jobs/:jobId/designs/:designId/regenerate
```

Request body:

```json
{
  "styleId": "minimal",
  "preferences": {
    "colourPalettes": ["cool"],
    "materials": ["stone"],
    "mood": "calm",
    "budget": "premium",
    "layout": "keep",
    "notes": ""
  }
}
```

The server:

1. Verifies job ownership.
2. Requires the source job to be completed.
3. Loads the original room photo and optional map.
4. Reuses the source design's matched product references.
5. Merges the style/preferences overrides.
6. Generates another image without re-running room analysis.
7. Creates a child design with `parent_design_id`.
8. Returns the new design DTO to the frontend.

## 10. Ownership and access control

AI endpoints use `identifyRequester`.

Ownership is checked as follows:

1. If `job.user_id` exists, the authenticated user must match it.
2. Otherwise, if `job.session_id` exists, the session ID must match.
3. A job without either owner field is treated as accessible.

This ownership check applies to:

- polling a job;
- viewing completed designs;
- regenerating a design.

## 11. Failure behavior

If any worker step fails:

```text
status = failed
error_code = underlying error code or GENERATION_FAILED
error_message = safe user-facing message
```

The raw provider error is logged server-side, while the frontend receives a safe message.

Known user-facing mappings include:

| Server condition | User-facing message |
|---|---|
| Missing Gemini API key | AI generation is not configured on the server |
| Billing/prepayment issue | Gemini billing credits have run out |
| Quota/rate limit | AI service is temporarily rate-limited |
| Invalid API key/permission | Gemini API key is invalid or misconfigured |
| Other generation failure | Unable to generate designs for this room |

The frontend stops polling, shows the error, and offers `Try Again`.

Transient polling/network errors are ignored and polling continues.

## 12. Current implementation notes

- Generation runs inside the API process using `setImmediate()`.
- There is no durable job queue or worker process yet.
- If the Node process stops during generation, the job may remain in `processing`.
- The default batch size is four concepts.
- Generated images are stored locally under `public/designs`.
- Product matching is optional for generation; if it fails, image generation continues with an empty product-reference list.
- `design_items` exists in the database schema, but the current generation worker stores the shopping list on the `designs.shopping_list` JSON column and does not currently insert `design_items` rows.
- The image model receives the actual room photo and optional map as inline base64 data.

## 13. Main implementation files

```text
Frontend
  resources/views/src/views/AIDesignStudioOverviewView.js
  resources/views/src/views/AIDesignStudioStartView.js
  resources/views/src/views/AIDesignStudioStyleView.js
  resources/views/src/views/AIDesignStudioPreferencesView.js
  resources/views/src/views/AIDesignStudioReviewView.js
  resources/views/src/views/AIDesignStudioProgressView.js
  resources/views/src/views/AIDesignStudioResultsView.js
  resources/views/src/controllers/useAIDesignStudioController.js
  resources/views/src/services/aiDesignStudioApi.js

API
  routes/api.js
  app/controllers/UploadController.js
  app/controllers/DesignJobController.js
  app/services/UploadService.js
  app/services/DesignJobService.js
  app/services/GeminiService.js
  app/services/GeminiClient.js
  app/services/ProductMatchService.js
  app/middlewares/identifyRequester.js

Persistence
  app/models/Asset.js
  app/models/DesignJob.js
  app/models/Design.js
  database/migrations/20261127000005-create-assets.js
  database/migrations/20261127000006-create-design-jobs.js
  database/migrations/20261127000007-create-designs.js
  database/migrations/20261127000008-create-design-items.js
```
