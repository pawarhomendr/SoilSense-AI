# SoilSense AI — API Documentation

## Base URL
- **Local (Vercel dev):** `http://localhost:3000/api` (via `npx vercel dev`)
- **Local (Vite only):** Not available — Vite dev server does not run serverless functions
- **Production:** `https://your-app.vercel.app/api`

> **Important:** The Vite dev server (`npm run dev`) does NOT proxy or execute Vercel serverless API functions. For local API development, you must use `npx vercel dev` (requires Vercel CLI and `vercel link`).

## Authentication
No client-side authentication. API keys are server-side only.

## Rate Limiting
| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/soil` | 20 req/min | 60s |
| `/api/crop-recommendation` | 15 req/min | 60s |
| `/api/fertilizer-advice` | 15 req/min | 60s |
| `/api/leaf-analysis` | 10 req/min | 60s |
| `/api/soil-image-analysis` | 10 req/min | 60s |
| `/api/health` | 60 req/min | 60s |

Exceeding limits returns HTTP 429 with JSON error.

## Error Format
All errors follow this structure:
```json
{
  "error": true,
  "message": "Human-readable error message",
  "details": "Optional technical details"
}
```

Common HTTP status codes:
- `400` — Invalid request body or parameters
- `413` — Payload too large (images > 5MB)
- `415` — Unsupported media type
- `429` — Rate limited
- `500` — Internal server error
- `502` — Upstream AI service error
- `503` — Service unavailable (SoilGrids timeout, AI not configured)

---

## Endpoints

### 1. Health Check
**GET** `/api/health`

Check service availability.

**Response (200)**
```json
{
  "status": "ok",
  "time": "2025-12-29T20:15:00.000Z",
  "services": {
    "ai": "configured",
    "soilgrids": "up"
  }
}
```

`ai`: `"configured"` or `"not-configured"` (based on `GEMINI_API_KEY`)
`soilgrids`: `"up"` or `"down (HTTP 500)"` or `"down (timeout/error)"`

---

### 2. Soil Data from SoilGrids
**POST** `/api/soil`

Fetch regional soil properties for a latitude/longitude from ISRIC SoilGrids.

**Request Body**
```json
{
  "lat": 23.25,
  "lon": 77.4
}
```

**Validation**
- `lat`: number, -90 to 90
- `lon`: number, -180 to 180

**Response (200)**
```json
{
  "profile": {
    "location": {"lat": 23.25, "lon": 77.4},
    "source": "soilgrids",
    "retrievedAt": "2025-12-29T20:15:00.000Z",
    "depthLabel": "0-15cm (2 depths)",
    "properties": [
      {
        "name": "Soil pH (water)",
        "value": 7.1,
        "unit": "pH",
        "depth": "0-5cm",
        "uncertainty": 0.4
      },
      {
        "name": "Total Nitrogen",
        "value": 1.24,
        "unit": "g/kg",
        "depth": "0-5cm",
        "uncertainty": 0.46
      },
      {
        "name": "Soil Organic Carbon",
        "value": 6.8,
        "unit": "g/kg",
        "depth": "0-5cm"
      },
      {
        "name": "Sand",
        "value": 26.7,
        "unit": "%",
        "depth": "0-5cm"
      },
      {
        "name": "Clay",
        "value": 37.3,
        "unit": "%",
        "depth": "0-5cm"
      }
    ]
  },
  "derivedTexture": "Clay Loam",
  "rateLimitRemaining": 19
}
```

**Notes**
- Properties include: pH, nitrogen, organic carbon, sand, clay at 0-5cm and 5-15cm depths
- Uncertainty included when available from SoilGrids (90% CI approximation)
- `derivedTexture` is USDA triangle approximation from sand/clay %
- Timeout: 15s; returns 503 if SoilGrids unavailable

---

### 3. Crop Recommendations
**POST** `/api/crop-recommendation`

Get top 5 suitable crops based on soil, season, irrigation, and category.

**Request Body**
```json
{
  "soil": {
    "pH": 7.2,
    "nitrogen": 1.15,
    "phosphorus": 18.5,
    "potassium": 145,
    "organicCarbon": 6.8,
    "clay": 38.5,
    "sand": 26.0,
    "texture": "Clay Loam",
    "source": "demo"
  },
  "location": {
    "lat": 23.5252,
    "lon": 77.8081,
    "name": "Vidisha District, Madhya Pradesh (Demo Farm)"
  },
  "season": "Kharif",
  "irrigation": "partial",
  "category": "any",
  "language": "en"
}
```

**Fields**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `soil.pH` | number | Yes | 3-11 |
| `soil.nitrogen` | number | No | g/kg (total N) |
| `soil.phosphorus` | number | No | mg/kg (available P) |
| `soil.potassium` | number | No | mg/kg (available K) |
| `soil.organicCarbon` | number | No | g/kg |
| `soil.clay` | number | No | % |
| `soil.sand` | number | No | % |
| `soil.texture` | string | No | e.g., "Clay Loam" |
| `soil.source` | enum | No | `"soilgrids" \| "manual" \| "demo"` |
| `location.lat` | number | No | |
| `location.lon` | number | No | |
| `location.name` | string | No | Display name |
| `season` | enum | Yes | `"Kharif" \| "Rabi" \| "Zaid"` |
| `irrigation` | enum | Yes | `"rainfed" \| "partial" \| "full"` |
| `category` | enum | Yes | `"cereals" \| "pulses" \| "oilseeds" \| "vegetables" \| "cash" \| "any"` |
| `language` | enum | Yes | `"en" \| "hi"` |

**Response (200)**
```json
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
      "suitabilityExplanation": {
        "en": "Ideal pH (6.5-7.5), high clay-loam water retention...",
        "hi": "आदर्श पीएच (6.5-7.5), उच्च दोमट जल धारण क्षमता..."
      },
      "idealSoil": {
        "en": "Well-drained clay loam to loam, pH 6.0-7.5",
        "hi": "अच्छी तरह से सूखी दोमट मिट्टी, pH 6.0-7.5"
      },
      "waterRequirements": {
        "en": "Moderate (450-700 mm). Rainfed compatible.",
        "hi": "मध्यम (450-700 मिमी)। वर्षा आधारित उपयुक्त।"
      },
      "season": "Kharif",
      "nutrientConsiderations": {
        "en": "Requires adequate Phosphorus and Rhizobium inoculation...",
        "hi": "पर्याप्त फास्फोरस और राइजोबियम टीकाकरण की आवश्यकता..."
      },
      "risksAndLimitations": {
        "en": "Sensitive to waterlogging during heavy monsoon...",
        "hi": "भारी मानसून में जलभराव के प्रति संवेदनशील..."
      },
      "whyRecommended": {
        "en": "Madhya Pradesh is India's leading soybean producer...",
        "hi": "मध्य प्रदेश भारत का प्रमुख सोयाबीन उत्पादक है..."
      },
      "expectedYieldEstimate": {
        "en": "18-24 Quintals/Hectare",
        "hi": "18-24 क्विंटल/हेक्टेयर"
      }
    }
  ]
}
```

**Scoring Logic**
- Deterministic agronomic rules (see `api/_lib/cropRules.ts`)
- Base scores reflect regional fit for Madhya Pradesh
- Adjustments: pH optimality ±6, N/P/K/OC sufficiency ±2-4, water balance ±6
- Top 5 by score returned
- If `GEMINI_API_KEY` configured: AI enhances explanations per crop

---

### 4. Fertilizer Advice
**POST** `/api/fertilizer-advice`

Get nutrient gap screening, organic alternatives, and application guidance.

**Request Body**
```json
{
  "soil": {
    "pH": 7.2,
    "nitrogen": 0.85,
    "phosphorus": 14.5,
    "potassium": 180,
    "organicCarbon": 5.2,
    "texture": "Clay Loam",
    "source": "manual"
  },
  "crop": "Soybean",
  "language": "hi"
}
```

**Fields**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `soil.pH` | number | Yes | 3-11 |
| `soil.nitrogen` | number | No | g/kg (total N) |
| `soil.phosphorus` | number | No | mg/kg (available P) |
| `soil.potassium` | number | No | mg/kg (available K) |
| `soil.organicCarbon` | number | No | g/kg |
| `soil.texture` | string | No | |
| `soil.source` | enum | No | `"soilgrids" \| "manual" \| "demo"` |
| `crop` | string | No | Target crop name |
| `language` | enum | Yes | `"en" \| "hi"` |

**Response (200)**
```json
{
  "advice": {
    "soilSummary": {
      "en": "Soil pH 7.2, Clay Loam texture...",
      "hi": "मिट्टी pH 7.2, दोमट गठन..."
    },
    "deficiencies": [
      {
        "en": "Total nitrogen is low (0.85 g/kg)...",
        "hi": "कुल नाइट्रोजन कम है (0.85 g/kg)..."
      }
    ],
    "generalGuidance": {
      "en": "Apply nutrients in split doses matched to crop growth stages...",
      "hi": "फसल की वृद्धि अवस्थाओं के अनुसार विभाजित खुराक..."
    },
    "organicAlternatives": [
      {"en": "Well-decomposed FYM: 5-10 t/ha...", "hi": "अच्छी तरह सड़ी गोबर खाद..."},
      {"en": "Vermicompost: 2-3 t/ha...", "hi": "वर्मीकंपोस्ट..."},
      {"en": "Bio-fertilizers: Rhizobium...", "hi": "जैव-उर्वरक: राइजोबियम..."}
    ],
    "applicationTips": [
      {"en": "Never apply urea on dry soil...", "hi": "सूखी मिट्टी पर बिना सिंचाई यूरिया..."},
      {"en": "Basal dose at sowing; top-dress at critical stages...", "hi": "बुवाई पर आधार खुराक..."}
    ],
    "disclaimer": {
      "en": "Regional screening estimates only — this does not replace laboratory soil testing...",
      "hi": "केवल क्षेत्रीय जांच अनुमान — यह प्रयोगशाला मिट्टी परीक्षण का विकल्प नहीं है..."
    }
  },
  "aiEnhanced": true,
  "source": "manual"
}
```

**Deficiency Thresholds (heuristics)**
- Nitrogen (total): < 0.6 g/kg
- Phosphorus (available): < 10 mg/kg
- Potassium (available): < 80 mg/kg
- Organic Carbon: < 4 g/kg
- pH: < 5.5 (acidic) or > 8.5 (alkaline)

---

### 5. Leaf Disease Detection (Vision)
**POST** `/api/leaf-analysis`

Analyze a crop leaf image for preliminary disease identification.

**Request Body**
```json
{
  "imageBase64": "/9j/4AAQSkZJRgABAQAAAQABAAD...",
  "mimeType": "image/jpeg",
  "crop": "Soybean"
}
```

**Fields**
| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `imageBase64` | string | Yes | Base64 encoded, max ~5MB decoded |
| `mimeType` | string | Yes | `"image/jpeg"`, `"image/jpg"`, `"image/png"` |
| `crop` | string | No | Max 40 chars |

**Validation**
- Base64 format check
- Decoded size ≤ 5MB
- MIME type in allowlist

**Response (200)**
```json
{
  "analysis": {
    "isCropLeaf": true,
    "diseaseName": {
      "en": "Soybean Rust (Preliminary Observation)",
      "hi": "सोयाबीन रस्ट (प्रारंभिक अवलोकन)"
    },
    "confidence": 89,
    "visibleSymptoms": [
      {"en": "Small brown-to-tan lesions with yellowish halos...", "hi": "निचली पत्तियों पर पीले halos..."}
    ],
    "possibleCauses": [
      {"en": "High relative humidity combined with morning dew...", "hi": "उच्च सापेक्ष आर्द्रता..."}
    ],
    "safeManagementSuggestions": [
      {"en": "Remove and destroy severely affected leaves...", "hi": "गंभीर रूप से प्रभावित पत्तियों..."},
      {"en": "Ensure adequate plant spacing...", "hi": "पर्याप्त पौधे की दूरी..."},
      {"en": "Consult local KVK before applying copper fungicides...", "hi": "तांबे आधारित कवकनाशी..."}
    ],
    "urgencyLevel": "Medium",
    "uncertaintyNote": {
      "en": "Visual image analysis is indicative only. Confirm with local agricultural extension officer...",
      "hi": "दृश्य छवि विश्लेषण केवल सांकेतिक है..."
    }
  },
  "aiPowered": true
}
```

**If image unclear/non-leaf:**
```json
{
  "analysis": {
    "isCropLeaf": false,
    "diseaseName": {"en": "Unclear — please retake photo", "hi": "अस्पष्ट — कृपया दोबारा फोटो लें"},
    "confidence": 0,
    "visibleSymptoms": [],
    "possibleCauses": [],
    "safeManagementSuggestions": [],
    "urgencyLevel": "Low",
    "uncertaintyNote": {"en": "...", "hi": "..."}
  },
  "aiPowered": true
}
```

**Safety Rules Enforced**
- Never confirmed diagnosis — always "preliminary observation"
- No chemical dosages — only general safe practices
- Consult KVK/agronomist before treatment
- Confidence reflects visual ambiguity honestly

---

### 6. Soil Image Analysis (Vision)
**POST** `/api/soil-image-analysis`

Qualitative visual observations of a soil sample photograph.

**Request Body**
```json
{
  "imageBase64": "/9j/4AAQSkZJRgABAQAAAQABAAD...",
  "mimeType": "image/jpeg"
}
```

**Fields** — Same as leaf analysis (no `crop` field)

**Response (200)**
```json
{
  "analysis": {
    "isSoilImage": true,
    "apparentColor": {
      "en": "Dark brown to deep black (typical Vertisol / black cotton soil)",
      "hi": "गहरा भूरा से गहरा काला (विशिष्ट काली कपासी मिट्टी)"
    },
    "visibleTextureClues": {
      "en": "Fine-grained appearance with moderate aggregate structure and cracking tendency when dry",
      "hi": "सूक्ष्म कणों वाली उपस्थिति और सूखने पर दरार पड़ने की प्रवृत्ति"
    },
    "organicMatterIndicators": {
      "en": "Medium-to-good organic carbon indicators visible from dark hue",
      "hi": "गहरे रंग से दिखाई देने वाले मध्यम से अच्छे कार्बनिक पदार्थ संकेतक"
    },
    "visibleDebrisOrStones": {
      "en": "Minimal surface stones or visible crop residue debris",
      "hi": "न्यूनतम सतह के पत्थर या दृश्य फसल अवशेष मलबा"
    }
  },
  "disclaimer": {
    "en": "Visual inspection CANNOT determine exact pH, NPK, or chemical composition. Use laboratory testing for accurate measurements.",
    "hi": "दृश्य निरीक्षण सटीक pH, NPK या रासायनिक संरचना नहीं बता सकता। सटीक माप के लिए प्रयोगशाला जांच कराएं।"
  },
  "aiPowered": true
}
```

**If not a soil image:**
```json
{
  "analysis": {
    "isSoilImage": false,
    "apparentColor": {"en": "Not determined", "hi": "निर्धारित नहीं"},
    "visibleTextureClues": {"en": "Not determined", "hi": "निर्धारित नहीं"},
    "organicMatterIndicators": {"en": "Not determined", "hi": "निर्धारित नहीं"},
    "visibleDebrisOrStones": {"en": "Not determined", "hi": "निर्धारित नहीं"}
  },
  "disclaimer": {...},
  "aiPowered": true
}
```

**Strict Rules**
- Never estimate pH, NPK, or exact composition
- Only qualitative visual observations
- Explicit disclaimer on every response

---

## Client SDK (Reference)

The frontend uses a typed API client in `client/src/services/api.ts`:

```typescript
import {
  fetchSoilGrids,
  requestCropRecommendations,
  requestFertilizerAdvice,
  requestLeafAnalysis,
  requestSoilImageAnalysis,
  checkHealth,
  saveSoilProfile,
  loadSoilProfile,
  saveRecentAnalysis,
  loadRecentAnalyses,
} from '@/services/api';
```

All functions return typed promises and throw `ApiError` on non-2xx responses.

---

## Versioning
Current: v1 (Hackathon MVP)
No formal versioning in URLs — breaking changes will increment major version in docs.
