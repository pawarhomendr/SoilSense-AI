# SoilSense AI

**Right Crop. Right Nutrients. Better Harvest.**

An AI-powered agricultural advisory platform for small-scale Indian farmers, initially focusing on Madhya Pradesh. Provides preliminary soil insights, crop recommendations, nutrient guidance, and leaf disease analysis without requiring expensive sensors.

## 🌾 Features

### Core Capabilities
- **GPS-Based Soil Analysis** — Fetch regional soil properties (pH, nitrogen, phosphorus, potassium, organic carbon, texture) from ISRIC SoilGrids at your field location
- **Manual Soil Entry** — Enter laboratory test results for more accurate recommendations
- **Demo Mode** — Test all features with a clearly-labeled fictional farm in Vidisha, Madhya Pradesh
- **AI Crop Recommendations** — Top 5 suitable crops scored by deterministic agronomic rules + Gemini AI explanations
- **AI Fertilizer Advisor** — Nutrient gap screening, organic alternatives, and application guidance
- **AI Leaf Disease Detection** — Upload leaf photos for preliminary disease identification with visible symptoms, causes, and safe management suggestions
- **Soil Visual Inspection** — Qualitative visual observations of soil color, texture clues, organic matter indicators
- **Bilingual (English + Hindi)** — Full UI and AI explanations in both languages
- **Farmer Dashboard** — Soil health overview, quick actions, recent analyses, and location map

### Technical Highlights
- **Server-side AI** — Gemini API key never leaves the server (Vercel serverless functions)
- **Modular SoilDataProvider** — SoilGrids integration with robust fallback to manual/demo modes
- **Deterministic Agronomic Rules** — Scoring based on pH, texture, season, irrigation, NPK for Madhya Pradesh cropping systems
- **No fake data** — Honest API unavailable messages; demo values clearly labeled
- **Production-ready** — TypeScript strict, Vite build, Vercel deployment compatible

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, TypeScript 5, Tailwind CSS 3 |
| UI Components | Custom components (shadcn/ui-inspired), Lucide React icons |
| Charts | Recharts |
| AI | Google Gemini 3.5 Flash-Lite (server-side via `@google/genai`) |
| Backend | Vercel Serverless Functions (Edge runtime) |
| Data | ISRIC SoilGrids REST API, OpenStreetMap embed |
| Deployment | Vercel |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key (for AI features)

### Installation
```bash
# Clone and install
git clone <your-repo>
cd SoilSense-AI
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY

# Development
npm run dev

# Production build
npm run build
npm run preview
```

### Environment Variables
```bash
# .env
GEMINI_API_KEY=your_gemini_api_key_here
VITE_APP_URL=http://localhost:5173
```

## 📁 Project Structure

```
SoilSense-AI/
├── api/                      # Vercel serverless functions (Edge runtime)
│   ├── _lib/
│   │   ├── aiService.ts      # Reusable Gemini service (text + vision)
│   │   ├── cropRules.ts      # Deterministic agronomic rules engine
│   │   ├── soilProvider.ts   # Modular SoilGrids provider + helpers
│   │   ├── types.ts          # Shared API types
│   │   └── validate.ts       # Input validation + rate limiting
│   ├── soil.ts               # POST /api/soil — SoilGrids fetch
│   ├── crop-recommendation.ts # POST /api/crop-recommendation
│   ├── fertilizer-advice.ts  # POST /api/fertilizer-advice
│   ├── leaf-analysis.ts      # POST /api/leaf-analysis (vision)
│   ├── soil-image-analysis.ts # POST /api/soil-image-analysis (vision)
│   └── health.ts             # GET /api/health
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/           # Reusable UI primitives (Button, Card, Input, etc.)
│   │   │   └── Layout/       # Header, Footer, AppLayout
│   │   ├── context/
│   │   │   └── LanguageContext.tsx  # EN/HI language state
│   │   ├── hooks/
│   │   │   └── useGeolocation.ts
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── SoilAnalysisPage.tsx
│   │   │   ├── CropRecommendationPage.tsx
│   │   │   ├── FertilizerAdvisorPage.tsx
│   │   │   ├── LeafDiseasePage.tsx
│   │   │   ├── SoilImagePage.tsx
│   │   │   └── AboutPage.tsx
│   │   ├── services/
│   │   │   └── api.ts        # Typed API client
│   │   ├── types/
│   │   │   └── index.ts      # Frontend types
│   │   ├── utils/
│   │   │   ├── cn.ts         # ClassName helper
│   │   │   ├── mockData.ts   # Demo mode data
│   │   │   └── translations.ts # EN/HI translations
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   └── tsconfig.json
├── public/
│   └── favicon.svg
├── .env.example
├── vercel.json
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/soil` | Fetch SoilGrids data for lat/lon |
| POST | `/api/crop-recommendation` | Get top-5 crop recommendations |
| POST | `/api/fertilizer-advice` | Nutrient gap screening + guidance |
| POST | `/api/leaf-analysis` | Leaf disease detection (vision) |
| POST | `/api/soil-image-analysis` | Soil visual inspection (vision) |
| GET | `/api/health` | Service health check |

## 🌱 Agronomic Rules Engine

The crop recommendation engine uses deterministic scoring based on:

- **Hard filters**: Season match, irrigation sufficiency, pH window, texture family
- **Scoring adjustments**: pH optimality, N/P/K/OC sufficiency, water balance
- **Region**: Tailored for Madhya Pradesh / Central India cropping systems
- **Crops covered**: Soybean, Wheat, Chickpea, Maize, Mustard, Blackgram, Paddy, Groundnut, Onion, Potato, Sesame

Scores are 0-100; top 5 returned. Gemini AI enhances with farmer-friendly explanations.

## 🔒 Security

- **API keys server-side only** — Never exposed to browser
- **Input validation** — All API inputs validated with Zod-like logic
- **Rate limiting** — In-memory sliding window per client IP
- **File upload limits** — 5MB max, JPEG/PNG only, base64 size check
- **No secrets in client** — `.env` not committed; use Vercel environment variables

## 🌍 Deployment (Vercel)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variable: `GEMINI_API_KEY`
4. Deploy — Vercel detects Vite + serverless functions automatically

The `vercel.json` configures:
- Frontend build output: `dist/`
- API rewrites: `/api/*` → serverless functions
- Function memory: 1024 MB, max duration: 30s

## ⚠️ Known Limitations

1. **SoilGrids API latency** — Often >10s; manual/demo fallback recommended for demos
2. **AI is preliminary** — Leaf disease detection is NOT a confirmed diagnosis
3. **No exact fertilizer dosages** — Requires lab soil test, crop stage, local validation
4. **Regional focus** — Rules calibrated for Madhya Pradesh / Central India
5. **No offline mode** — Requires internet for AI and SoilGrids

## 📚 Data Sources & Attribution

- **ISRIC SoilGrids** — Spatial soil property predictions (pH, nitrogen, SOC, sand, clay) — https://www.isric.org/explore/soilgrids
- **OpenStreetMap** — Interactive location maps — © OpenStreetMap contributors
- **Google Gemini** — AI text generation and vision analysis
- **Agronomic guidelines** — ICAR/SAU extension recommendations for Madhya Pradesh

## 📝 License

MIT License — See LICENSE file for details.

---

Built with ❤️ for hackathon submission (deadline: 3 January 2027).

**Co-Authored-By: Claude Code <noreply@anthropic.com>**