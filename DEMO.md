# Demo Instructions — SoilSense AI

## Quick Demo Flow (3 minutes)

### 1. Landing Page → Dashboard
- Open the app → Click **"Open Dashboard"** (or "डैशबोर्ड खोलें" in Hindi)
- Notice the clean, modern UI with agricultural green theme

### 2. Soil Analysis (GPS or Demo)
**Option A: GPS (requires permission)**
1. Navigate to **"Soil GPS & Analysis"**
2. Click **"Detect My GPS Location"**
3. Allow browser location permission
4. Click **"Fetch SoilGrids Data"** — wait for API response (may take 10-20s)
5. View soil properties table with source, depth, units, uncertainty

**Option B: Demo Mode (instant, recommended for judging)**
1. Navigate to **"Soil GPS & Analysis"**
2. Click **"Load Madhya Pradesh Demo Sample"** (purple button)
3. See fictional farm data from Vidisha district:
   - pH: 7.2 (balanced)
   - Nitrogen: 115 g/kg
   - Phosphorus: 18.5 mg/kg
   - Potassium: 145 mg/kg
   - Organic Carbon: 6.8 g/kg
   - Texture: Clay Loam
4. Click **"Save Soil Profile"** → auto-redirects to Dashboard

### 3. Crop Recommendations
1. On Dashboard, click **"Get Crop Recommendations"** (or navigate directly)
2. Select:
   - Season: **Kharif** (or Rabi/Zaid)
   - Irrigation: **Partial** (or Rainfed/Full)
   - Category: **All crops**
3. Click **"Generate Recommendations"**
4. View top 5 crops with:
   - Suitability score (0-100)
   - Plain-language explanation
   - Ideal soil, water needs, nutrients, risks, why recommended, yield estimate
5. Notice **AI enhanced** badge if GEMINI_API_KEY is configured

**Demo crops you'll see:**
- Soybean (94%) — Kharif, rainfed-friendly, MP's #1 crop
- Wheat (91%) — Rabi, needs irrigation
- Chickpea (88%) — Rabi, low water, drought tolerant
- Maize (85%) — Kharif/Rabi/Zaid, high water
- Mustard (82%) — Rabi, low water, oilseed

### 4. Fertilizer Advisor
1. Navigate to **"Fertilizer Advisor"**
2. Optionally enter target crop (e.g., "Soybean")
3. Click **"Get Nutrient Advice"**
4. View:
   - Soil nutrient summary
   - Flagged deficiencies (N, P, K, OC, pH)
   - General guidance (split doses, neem-coated urea)
   - Organic alternatives (FYM, vermicompost, bio-fertilizers)
   - Application tips
   - **Prominent disclaimer**: Not a substitute for lab testing

### 5. Leaf Disease Detection
1. Navigate to **"Leaf Disease Detection"**
2. Click upload area → Select a leaf photo (JPG/PNG, <5MB)
   - Test with any clear crop leaf photo
   - Or use a blurry/non-leaf image to see "unclear" handling
3. Optionally enter crop name
4. Click **"Analyze Leaf Image"**
5. See preliminary results:
   - Disease name (with "Preliminary" label)
   - Confidence % (honest uncertainty)
   - Visible symptoms
   - Possible causes
   - Safe management suggestions (NO chemical dosages)
   - Urgency level (Low/Medium/High)
   - Uncertainty note
   - **Disclaimer**: Not a confirmed diagnosis

### 6. Soil Visual Inspection
1. Navigate to **"Soil Visual Check"**
2. Upload soil sample photo
3. Click **"Inspect Soil Image"**
4. See qualitative observations only:
   - Apparent color
   - Visible texture clues
   - Organic matter indicators
   - Visible debris/stones
   - **Clear disclaimer**: Cannot determine pH/NPK from images

### 7. Language Toggle
- Click **"हिंदी"** / **"English"** in header
- All UI, navigation, AI explanations switch instantly
- Hindi uses simple farmer-friendly language (not overly technical)

### 8. About & Methodology
- Navigate to **"About & Methodology"**
- See data sources, decision pipeline, AI safety notes

---

## Demo Mode Data (Pre-loaded)

The demo farm represents a **fictional farm in Vidisha District, Madhya Pradesh**:

| Property | Value | Unit | Source |
|----------|-------|------|--------|
| pH | 7.2 | pH | Demo |
| Nitrogen | 115 | g/kg | Demo |
| Phosphorus | 18.5 | mg/kg | Demo |
| Potassium | 145 | mg/kg | Demo |
| Organic Carbon | 6.8 | g/kg | Demo |
| Clay | 38.5 | % | Demo |
| Sand | 26.0 | % | Demo |
| Texture | Clay Loam | — | Demo |

**All demo values are clearly labeled** with purple "Demo Mode Active" badges throughout the UI.

---

## For Judges: Key Talking Points

1. **No fake data** — When SoilGrids fails, we show honest error + manual entry + demo mode
2. **Server-side AI** — API key never in browser; secure Vercel functions
3. **Deterministic + AI hybrid** — Agronomic rules ensure scientific consistency; Gemini adds farmer-friendly language
4. **Bilingual** — Full Hindi support with simple vocabulary
5. **Production architecture** — TypeScript strict, modular providers, rate limiting, input validation
6. **Hackathon MVP scope** — 8 pages, all features functional, deployable to Vercel

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| SoilGrids timeout | Use Demo Mode (instant) |
| "AI not configured" | Add GEMINI_API_KEY to Vercel env vars |
| Image upload fails | Ensure JPG/PNG < 5MB |
| GPS denied | Use manual coordinates or Demo Mode |
| Hindi not showing | Click language toggle in header |

---

## Demo Credentials (if needed)

No authentication required — fully open for demonstration.