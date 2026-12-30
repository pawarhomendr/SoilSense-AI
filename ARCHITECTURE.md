# SoilSense AI — Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Browser (React + Vite)                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │  Landing    │ │ Dashboard   │ │ Soil Analysis│ │ Crop Recs   │   │
│  │  Page       │ │ Page        │ │ Page        │ │ Page        │   │
│  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘   │
│         │               │               │               │           │
│         └───────────────┴───────────────┴───────────────┘          │
│                         │                                            │
│              Typed API Client (services/api.ts)                     │
│                         │                                            │
└─────────────────────────┼───────────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   Vercel Serverless Functions (Edge)                 │
│  ┌────────────┐ ┌─────────────────┐ ┌───────────────┐ ┌───────────┐ │
│  │ /api/soil  │ │/api/crop-rec    │ │/api/fertilizer│ │/api/health│ │
│  │ POST       │ │ POST            │ │ POST          │ │ GET       │ │
│  └─────┬──────┘ └────────┬────────┘ └───────┬───────┘ └───────────┘ │
│        │                 │                  │                        │
│        │         ┌───────┴───────┐          │                        │
│        ▼         ▼               ▼          ▼                        │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                  Shared Library (api/_lib/)                  │    │
│  │  ┌──────────┐  ┌────────────┐  ┌───────────┐  ┌──────────┐  │    │
│  │  │soilProvider│  │ cropRules  │  │ aiService │  │ validate │  │    │
│  │  └──────────┘  └────────────┘  └───────────┘  └──────────┘  │    │
│  └─────────────────────────────────────────────────────────────┘    │
│        │                 │                  │                        │
│        ▼                 ▼                  ▼                        │
│  ┌────────────┐  Deterministic    ┌─────────────────┐               │
│  │ISRIC       │  Agronomic Rules  │  Google Gemini  │               │
│  │SoilGrids   │  (11 crops, MP)   │  3.5 Flash-Lite    │               │
│  │REST API    │                   │  (Server-side)  │               │
│  └────────────┘                   └─────────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Routing
- `/` — Landing page (no layout)
- `/dashboard` — Main farmer dashboard
- `/soil-analysis` — GPS/manual/demo soil data
- `/crop-recommendations` — Top 5 crop picker
- `/fertilizer` — Nutrient management
- `/leaf-disease` — Leaf image upload + AI vision
- `/soil-image` — Soil visual inspection
- `/about` — Methodology & sources

### State Management
- **LanguageContext** — React Context for EN/HI toggle (persisted in localStorage)
- **LocalStorage** — Soil profile, recent analyses (demo persistence)
- **No global state library** — Props + context sufficient for MVP scope

### UI Components (`client/src/components/ui/`)
| Component | Purpose |
|-----------|---------|
| Button | Primary/secondary/outline/ghost/danger + loading + icon |
| Card | Elevated surface with optional header/content |
| Input | Form input with label, error, hint, suffix |
| Select | Styled native select with options |
| Alert | Info/success/warning/error/demo variants |
| StatusBadge | Colored pill for source, urgency, mode |
| LoadingSpinner | Accessible spinner with label |
| EmptyState | Illustrated empty state with action |

### Design System
- **Colors**: Primary (green), Soil (warm brown), Surface (neutral gray)
- **Typography**: Inter (body), Poppins (display)
- **Shadows**: soft, card, elevated
- **Radius**: xl (1rem), 2xl (1.5rem)
- **Responsive**: Mobile-first, breakpoints at 640/1024px

## Backend Architecture

### Serverless Functions (Edge Runtime)
All functions in `api/` run on Vercel Edge with:
- 1024 MB memory
- 30s max duration
- Streaming responses where applicable

### Shared Libraries (`api/_lib/`)

#### `soilProvider.ts` — Modular Soil Data Provider
```typescript
interface SoilDataProvider {
  readonly name: string;
  isAvailable(): Promise<boolean>;
  getSoilProfile(lat: number, lon: number): Promise<SoilProfile>;
}
```
- **SoilGridsProvider** — ISRIC REST API with 12s timeout
- **Verified field mappings** (Dec 2025):
  - `phh2o`: mean ×10 → pH
  - `nitrogen`: cg/kg ÷100 → g/kg
  - `soc`: dg/kg ÷10 → g/kg
  - `sand/clay`: g/kg ÷10 → %
- **Derived texture** — USDA triangle approximation from sand/clay %
- **Never invents values** — Throws on failure; caller handles fallback

#### `cropRules.ts` — Deterministic Agronomic Engine
- **11 crops** calibrated for Madhya Pradesh
- **Hard filters**: season, irrigation, pH window, texture family
- **Scoring**: baseScore (regional fit) ± adjustments for pH optimality, NPK/OC sufficiency, water balance
- **Output**: Top 5 crops with matched/penalty factors for AI prompting

#### `aiService.ts` — Reusable Gemini Service
```typescript
generateJson<T>(prompt, options?)    // Text → JSON
analyzeImageJson<T>(prompt, image)   // Vision → JSON
```
- **Server-side only** — API key via `process.env.GEMINI_API_KEY`
- **JSON mode** — `responseMimeType: 'application/json'`
- **Timeouts**: 30s (text), 45s (vision)
- **Error class** — `AiNotConfiguredError` for graceful degradation

#### `validate.ts` — Input Validation & Rate Limiting
- `validateLatLon()` — Bounds checking
- `clampNumber()` — Range clamping with undefined passthrough
- `readBody()` — Size-capped request parsing (6MB)
- `rateLimit()` — In-memory sliding window (per IP, per endpoint)
- `jsonError()/jsonOk()` — Standardized responses

### API Endpoints Detail

#### `POST /api/soil`
```json
// Request
{ "lat": 23.25, "lon": 77.4 }

// Response (200)
{
  "profile": {
    "location": {"lat": 23.25, "lon": 77.4},
    "source": "soilgrids",
    "retrievedAt": "2025-12-29T...",
    "depthLabel": "0-15cm (2 depths)",
    "properties": [
      {"name": "Soil pH (water)", "value": 7.1, "unit": "pH", "depth": "0-5cm", "uncertainty": 0.4}
    ]
  },
  "derivedTexture": "Clay Loam",
  "rateLimitRemaining": 19
}
```

#### `POST /api/crop-recommendation`
```json
// Request
{
  "soil": {"pH": 7.2, "nitrogen": 115, ...},
  "location": {"lat": 23.5, "lon": 77.8},
  "season": "Kharif",
  "irrigation": "partial",
  "category": "any",
  "language": "en"
}

// Response (200)
{
  "season": "Kharif",
  "irrigation": "partial",
  "category": "any",
  "aiEnhanced": true,
  "recommendations": [
    {
      "id": "soybean",
      "name": {"en": "Soybean", "hi": "सोयाबीन"},
      "suitabilityScore": 94,
      "suitabilityExplanation": {"en": "...", "hi": "..."},
      ...
    }
  ]
}
```

#### `POST /api/fertilizer-advice`
```json
// Request
{
  "soil": {"pH": 7.2, "nitrogen": 0.5, ...},
  "crop": "Soybean",
  "language": "hi"
}

// Response (200)
{
  "advice": {
    "soilSummary": {"en": "...", "hi": "..."},
    "deficiencies": [{"en": "...", "hi": "..."}],
    "generalGuidance": {"en": "...", "hi": "..."},
    "organicAlternatives": [{"en": "...", "hi": "..."}],
    "applicationTips": [{"en": "...", "hi": "..."}],
    "disclaimer": {"en": "...", "hi": "..."}
  },
  "aiEnhanced": true,
  "source": "demo"
}
```

#### `POST /api/leaf-analysis` (Vision)
```json
// Request
{
  "imageBase64": "/9j/4AAQSkZJRgABAQ...",
  "mimeType": "image/jpeg",
  "crop": "Soybean"
}

// Response (200)
{
  "analysis": {
    "isCropLeaf": true,
    "diseaseName": {"en": "Soybean Rust", "hi": "सोयाबीन रस्ट"},
    "confidence": 89,
    "visibleSymptoms": [{"en": "...", "hi": "..."}],
    "possibleCauses": [{"en": "...", "hi": "..."}],
    "safeManagementSuggestions": [{"en": "...", "hi": "..."}],
    "urgencyLevel": "Medium",
    "uncertaintyNote": {"en": "...", "hi": "..."}
  },
  "aiPowered": true
}
```

#### `POST /api/soil-image-analysis` (Vision)
```json
// Response (200)
{
  "analysis": {
    "isSoilImage": true,
    "apparentColor": {"en": "Dark brown", "hi": "गहरा भूरा"},
    "visibleTextureClues": {"en": "Clay-like", "hi": "मिट्टी जैसी"},
    "organicMatterIndicators": {"en": "Dark hue", "hi": "गहरा रंग"},
    "visibleDebrisOrStones": {"en": "Minimal", "hi": "न्यूनतम"}
  },
  "disclaimer": {"en": "Cannot determine pH/NPK...", "hi": "..."},
  "aiPowered": true
}
```

#### `GET /api/health`
```json
// Response (200)
{
  "status": "ok",
  "time": "2025-12-29T...",
  "services": {"ai": "configured", "soilgrids": "up"}
}
```

## Data Flow Examples

### Soil Analysis → Dashboard
1. User clicks "Detect GPS" → `navigator.geolocation.getCurrentPosition()`
2. Coords sent to `POST /api/soil` → SoilGridsProvider fetches
3. Response → `SoilProfileState` in React → "Save Soil Profile"
4. `saveSoilProfile()` → localStorage → Dashboard loads via `loadSoilProfile()`

### Crop Recommendations
1. User selects season/irrigation/category → `requestCropRecommendations()`
2. Server merges soil profile + selections → `scoreCrops()` (deterministic)
3. If Gemini configured: loop top 5 → `generateJson()` for explanations
4. Response → Render cards with score bars, bilingual details

### Leaf Disease Detection
1. User uploads image → `FileReader.readAsDataURL()` → base64
2. `requestLeafAnalysis(base64, mimeType, crop)`
3. Server → `analyzeImageJson()` with strict prompt (preliminary only)
4. Response → Render confidence bar, symptom lists, uncertainty note

## Security Architecture

### API Key Protection
```
┌──────────────┐     HTTPS      ┌────────────────────┐
│   Browser    │ ─────────────► │ Vercel Edge Func   │
│  (no key)    │                │ (GEMINI_API_KEY)   │
└──────────────┘                └─────────┬──────────┘
                                          │
                              ┌───────────┴───────────┐
                              ▼                       ▼
                         Google Gemini            ISRIC SoilGrids
                         (AI calls)               (public API)
```

### Rate Limiting
- Per-client IP (via `x-forwarded-for`)
- Sliding window: 60s default
- Limits: 20/min (soil), 15/min (crop/fertilizer), 10/min (vision)

### Input Validation
- Lat/lon bounds: [-90,90] × [-180,180]
- Soil values clamped to agronomic ranges
- Image: base64 size check (5MB), MIME allowlist (JPEG/PNG)
- No SQL/NoSQL — no injection vectors

## Deployment Architecture

### Vercel Configuration (`vercel.json`)
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {"source": "/api/(...)", "destination": "/api/$1"},
    {"source": "/((?!api/).*)", "destination": "/index.html"}
  ],
  "functions": {
    "api/**": {"memory": 1024, "maxDuration": 30}
  }
}
```

### Build Pipeline
```
npm run build
  ├── tsc              # TypeScript check (all workspaces)
  └── vite build       # Client bundle → dist/
       ├── index.html
       └── assets/index-[hash].js + .css
```

### Environment Variables (Vercel Dashboard)
| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google AI Studio API key |

## Testing Strategy

### Type Safety
- `tsc --noEmit` passes (strict mode)
- Shared types in `api/_lib/types.ts` used by both client + server

### Manual Test Checklist
- [ ] Landing → Dashboard navigation
- [ ] GPS detection (permission granted/denied)
- [ ] SoilGrids fetch (success + timeout handling)
- [ ] Manual entry save → Dashboard shows data
- [ ] Demo mode loads → all pages work
- [ ] Crop recs: all 3 seasons × 3 irrigation × 6 categories
- [ ] Fertilizer: with/without soil profile, with/without crop
- [ ] Leaf analysis: clear leaf / blurry / non-leaf image
- [ ] Soil image: soil / non-soil image
- [ ] Language toggle: all pages, all AI text
- [ ] Build succeeds, preview works

## Extensibility Points

| Area | Extension Path |
|------|----------------|
| New soil provider | Implement `SoilDataProvider` interface |
| New crops | Add to `CROP_RULES` array in `cropRules.ts` |
| New AI prompts | Modify prompts in respective API endpoints |
| New languages | Add to `TRANSLATIONS` in `client/src/utils/translations.ts` |
| New pages | Add route in `App.tsx`, create page component |
| Weather API | Add endpoint + dashboard widget (when reliable) |

---

*Architecture version: 1.0 (Hackathon MVP)*