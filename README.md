# Heavy Metal Pollution Index (HPI) & Evaluation Index (HEI) Assessment Platform

A full-stack, responsive web application for assessing heavy metal pollution in water samples, performing automated scientific calculations, comparing measurements with authoritative WHO and BIS drinking water standards, rendering spatial contamination maps, and generating certified environmental reports.

---

## 1. System Overview & Architecture

The application provides a computational and visualization framework for environmental scientists, hydrologists, and municipal water authorities.

```
heavy-metal-pollution-app/
├── client/                     # Frontend (React 19, Vite, Recharts, Leaflet, Lucide)
│   ├── src/
│   │   ├── components/         # Reusable UI components (Sidebar, Navbar, MetricCard, Banner, etc.)
│   │   ├── context/            # AuthContext (JWT session state & role permissions)
│   │   ├── layouts/            # AppLayout (Responsive drawer navigation & shell)
│   │   ├── pages/              # 16 complete views including Landing, Dashboard, Maps, Reports
│   │   ├── services/           # Axios API service client
│   │   ├── styles/             # Responsive light theme and scientific status colors
│   │   └── utils/              # Formatting helpers and HPI/HEI classification badges
│   ├── index.html              # SEO optimized HTML with Leaflet styling
│   ├── package.json
│   └── .env.example
├── server/                     # Backend REST API (Node.js, Express, Mongoose, JWT, Bcrypt)
│   ├── src/
│   │   ├── config/             # Robust MongoDB connection with health check status
│   │   ├── controllers/        # Auth, Sample, Assessment, Standard, Dashboard, Report, Audit
│   │   ├── middleware/         # JWT verification, Role authorization, Rate limiters, Error handler
│   │   ├── models/             # User, WaterSample, ReferenceStandard, PollutionAssessment, AuditLog
│   │   ├── routes/             # Express API router definitions
│   │   ├── services/           # HPI and HEI mathematical calculation engine & unit normalizer
│   │   ├── validators/         # Input validation & sanitization via express-validator
│   │   ├── app.js              # Express application assembly
│   │   └── server.js           # Server startup (strictly connects to MongoDB before HTTP listen)
│   ├── scripts/
│   │   ├── seed.js             # Seed script for demo accounts, standards, and labeled test samples
│   │   ├── train_water_quality_model.py
│   │   └── water_quality_model.py # Notebook model inference
│   ├── models/
│   │   └── water_quality_prediction_model.joblib
│   ├── requirements-model.txt
│   ├── tests/
│   │   ├── calculation.test.js # Precision unit tests for HPI & HEI math formulas
│   │   ├── api.test.js         # Supertest integration tests for REST endpoints
│   │   └── predictionModel.test.js # Model endpoint validation and nine-metal output
│   ├── package.json
│   └── .env.example
├── package.json                # Root package with unified developer scripts
├── README.md                   # Full system documentation
└── .gitignore
```

---

## 2. Mathematical Formulations & Scientific Methodology

### 2.1 Heavy Metal Pollution Index (HPI)
**Citations:**  
- *Prasad, B., & Bose, J. M. (2001).* "Evaluation of the heavy metal pollution index for ground water of an abandoned open cast coal mine." *Environment International*, 27(6), 463-467.  
- *Mohan, S. V., Nithila, P., & Reddy, S. J. (1996).* "Estimation of heavy metal in drinking water and development of heavy metal pollution index." *Journal of Environmental Science & Health Part A*.

$$\text{HPI} = \frac{\sum_{i=1}^{n} (W_i \times Q_i)}{\sum_{i=1}^{n} W_i}$$

Where:
- **$W_i$ (Unit Weight):** Inversely proportional to standard permissible value $S_i$:
  $$W_i = \frac{k}{S_i} \quad \text{where} \quad k = \frac{1}{\sum_{i=1}^{n} \left(\frac{1}{S_i}\right)}$$
  *(This ensures $\sum W_i = 1$, giving higher weighting factors to metals with stricter permissible limits like Pb, Cd, As).*
- **$Q_i$ (Sub-index Rating):**
  $$Q_i = \frac{|M_i - I_i|}{S_i - I_i} \times 100$$
  - $M_i$: Measured heavy metal concentration ($\text{mg/L}$).
  - $I_i$: Ideal concentration value ($0.0\ \text{mg/L}$ for toxic heavy metals as per WHO guidelines).
  - $S_i$: Standard permissible limit ($\text{mg/L}$).
  - Thus: $Q_i = \left(\frac{M_i}{S_i}\right) \times 100$.

#### HPI Classification Thresholds:
| HPI Value | Classification Category | Screening Decision | Water Quality Implication |
| :--- | :--- | :--- | :--- |
| **$< 50$** | **Low Pollution** | Within selected threshold | Good water quality, safe for consumption |
| **$50 - 100$** | **Medium / Threshold Pollution** | Requires review | Moderate pollution, continuous monitoring needed |
| **$> 100$** | **High Pollution** | Exceeds selected threshold | Unsuitable for consumption without treatment |

---

### 2.2 Heavy Metal Evaluation Index (HEI)
**Citation:**  
- *Edet, A. E., & Offiong, O. E. (2002).* "Evaluation of water quality index of drinking water in Calabar Municipality, Nigeria." *Environmental Geology*, 42(5), 452-460.

$$\text{HEI} = \sum_{i=1}^{n} \frac{C_i}{\text{MAC}_i}$$

Where:
- $C_i$: Measured concentration of metal $i$ ($\text{mg/L}$).
- $\text{MAC}_i$: Maximum Allowable Concentration under selected standard ($\text{mg/L}$).

#### HEI Classification Thresholds:
| HEI Value | Classification Category | Screening Decision |
| :--- | :--- | :--- |
| **$< 10$** | **Low Heavy Metal Pollution** | Within selected threshold |
| **$10 - 20$** | **Medium Heavy Metal Pollution** | Requires review |
| **$> 20$** | **High Heavy Metal Pollution** | Exceeds selected threshold |

---

## 3. Reference Standards Implemented

The application includes verified, versioned limits in $\text{mg/L}$:

| Metal Chemical Symbol | Element Name | WHO (4th Edition) Limit | BIS (IS 10500:2012) Limit | Primary Health Risk / Target Organ |
| :--- | :--- | :--- | :--- | :--- |
| **Pb** | Lead | $0.01\ \text{mg/L}\ (10\ \mu\text{g/L})$ | $0.01\ \text{mg/L}$ | Neurotoxicity & developmental impairment |
| **Cd** | Cadmium | $0.003\ \text{mg/L}\ (3\ \mu\text{g/L})$ | $0.003\ \text{mg/L}$ | Renal dysfunction & lifetime bioaccumulation |
| **Cr** | Chromium | $0.05\ \text{mg/L}\ (50\ \mu\text{g/L})$ | $0.05\ \text{mg/L}$ | Total chromium carcinogenic concern |
| **Cu** | Copper | $2.0\ \text{mg/L}$ | $0.05\ \text{mg/L}$ | Acute gastrointestinal distress & liver toxicity |
| **Zn** | Zinc | $3.0\ \text{mg/L}$ | $5.0\ \text{mg/L}$ | Aesthetic deterioration and metallic taste |
| **Ni** | Nickel | $0.07\ \text{mg/L}\ (70\ \mu\text{g/L})$ | $0.02\ \text{mg/L}$ | Contact dermatitis and cellular damage |
| **Fe** | Iron | $0.3\ \text{mg/L}$ | $0.3\ \text{mg/L}$ | Taste threshold, turbidity, and pipe staining |
| **As** | Arsenic | $0.01\ \text{mg/L}\ (10\ \mu\text{g/L})$ | $0.01\ \text{mg/L}$ | Skin lesions, circulatory issues, carcinogen |
| **Hg** | Mercury | $0.006\ \text{mg/L}\ (6\ \mu\text{g/L})$ | $0.001\ \text{mg/L}$ | Neurological disorder and kidney damage |

*Note: Standards maintain strict historical immutability. When an assessment is generated, the exact standard snapshots are bound to the calculation record.*

---

## 4. Quick Start & Local Setup

### 4.1 Prerequisites
- **Node.js**: v18.0+ or v22.0+
- **Python**: 3.11 or later (for the notebook-trained metal concentration model)
- **MongoDB**: MongoDB Atlas cluster OR local MongoDB instance (`mongodb://127.0.0.1:27017`)

### 4.2 Installation
In the project root folder:
```bash
# 1. Install server dependencies
cd server
npm install

# 2. Install the model runtime and train the notebook's Random Forest pipeline
python -m pip install -r requirements-model.txt
npm run model:train

# 3. Install client dependencies
cd ../client
npm install
```

The model is reproduced from `Water_Quality_prediction.ipynb` using the bundled 500-row dataset and the notebook's final 200-tree Random Forest pipeline. It is available at `POST /api/predict/metals` and accepts district, state, water source, coordinates, pH, TDS, turbidity, and year. Set `PYTHON_EXECUTABLE` if the Python interpreter used to install the model dependencies is not the default `python` command.

The notebook reports a geographic holdout R² of **-0.03821** for this model, so estimates generalize poorly to unseen districts. This is a synthetic-data demonstration, not a validated water-safety test or a substitute for laboratory analysis.

### 4.3 Configure Environment Variables
In `server/.env`:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/heavy_metal_db
JWT_SECRET=super_secret_heavy_metal_assessment_token_2026_xyz987
PORT=5001
CLIENT_URL=http://localhost:5173
NODE_ENV=development
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

In `client/.env`:
```env
VITE_API_URL=http://localhost:5001/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Use the same Google OAuth Web application client ID in both files. In Google Cloud Console, enable Google Identity Services and add `http://localhost:5173` as an authorized JavaScript origin. Restart both development servers after configuring the IDs. Google sign-in creates client analyst accounts only; administrator accounts must use the administrator sign-in form.

### 4.4 Seed Database with Initial Data
Initialize default users, official standards, and realistic labeled demonstration samples:
```bash
cd server
npm run seed
```

### 4.5 Start Backend & Frontend
Terminal 1 (Backend API):
```bash
cd server
npm run dev
# Running on http://localhost:5001
# Health check: http://localhost:5001/api/health
```

Terminal 2 (Frontend Client):
```bash
cd client
npm run dev
# Running on http://localhost:5173
```

---

## Render Deployment (Single Full-Stack Service)

Configure the Render web service with:

- **Build Command:** `npm run render:build`
- **Start Command:** `npm start --prefix server`
- **Health Check Path:** `/api/health`

Set `NODE_ENV`, `MONGODB_URI`, and `JWT_SECRET` in the Render environment. Leave `VITE_API_URL` unset when serving the frontend and API from the same Render service; production builds use the same-origin `/api` path. The frontend is served at `/`, while API endpoints remain under `/api`.

---

## Vercel Deployment (Frontend and API)

Deploy both parts from this repository as two Vercel projects. The Express API uses Vercel's serverless runtime; MongoDB remains hosted on Atlas.

### Backend project

1. Import the repository into Vercel and set **Root Directory** to `server`.
2. Vercel detects the exported Express app in `server/index.js`. Keep the default install and build settings.
3. Configure these backend environment variables in Vercel:
   - `MONGODB_URI`: the MongoDB Atlas connection string for the existing `aquaindex` database.
   - `JWT_SECRET`: the same secret used by the current backend.
   - `GOOGLE_CLIENT_ID`: required only if Google sign-in is enabled.
   - `OPENAI_API_KEY`: optional; required for the OpenAI chatbot rather than its local fallback.
4. Deploy and note the backend URL.

### Frontend project

1. Import the same repository into a second Vercel project and set **Root Directory** to `client`.
2. Use **Build Command** `npm run build` and **Output Directory** `dist`.
3. Set `VITE_API_URL` to the backend URL followed by `/api` (for example, `https://your-api.vercel.app/api`) and configure `VITE_GOOGLE_CLIENT_ID` if Google sign-in is enabled.
4. Deploy the frontend, then add `CLIENT_URL` to the backend project's Vercel environment variables using the exact frontend production origin (without a path) and redeploy the backend.

The client rewrite configuration supports routes such as `/login` and `/dashboard`. The backend connects to Atlas on demand and reuses the connection while its Vercel instance is warm; no long-running `npm start` process is used by Vercel.

**Runtime limitation:** `POST /api/predict/metals` starts a Python subprocess and depends on a scikit-learn model. It is not supported by this Node-only Vercel function setup. That feature needs a separately deployed Python inference service and frontend routing; it will not automatically fall back to Render. The other Node API routes run on Vercel.

---

## 5. MongoDB Atlas Cloud Database Setup Instructions

To connect to cloud-hosted MongoDB Atlas:

1. **Sign Up / Sign In**: Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and log in.
2. **Create a Cluster**:
   - Choose the **M0 Free Shared Tier**.
   - Select your preferred cloud provider and closest region (e.g., AWS / Mumbai, Frankfurt, or N. Virginia).
3. **Configure Database Access (User Credentials)**:
   - Navigate to **Security > Database Access**.
   - Click **Add New Database User**.
   - Choose **Password** authentication.
   - Enter a username (e.g., `aquaindex_admin`) and a secure password.
   - Assign user privileges: **Read and write to any database**.
4. **Configure Network Access (IP Whitelist)**:
   - Navigate to **Security > Network Access**.
   - Click **Add IP Address**.
   - For cloud development / deployment, click **Allow Access from Anywhere** (`0.0.0.0/0`) or add your specific IP address.
5. **Obtain Connection String**:
   - Navigate to **Databases > Clusters**, click **Connect**.
   - Select **Drivers (Node.js)**.
   - Copy the SRV URI string. It looks like:
     ```
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/heavy_metal_db?retryWrites=true&w=majority
     ```
6. **Update `.env`**:
   - Paste the connection string into `server/.env` as `MONGODB_URI`, replacing `<username>` and `<password>`.
   - Run `npm run seed` to populate your Atlas cluster!

---

## 6. Pre-Configured Demo Accounts

These local demo credentials are created only by `npm run seed`:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@environmental.org` | `Admin@12345` | Full system control, reference standards creation/editing, audit log reviews |
| **Analyst** | `analyst@environmental.org` | `Analyst@12345` | Water sample registration, edit/delete own samples, run HPI & HEI calculations |
| **Viewer** | `viewer@environmental.org` | `Viewer@12345` | Read-only access to samples, charts, map hotspots, and PDF/CSV report exports |

**Do not run `npm run seed` against production:** it clears and recreates the application collections. For deployment, run `npm run admin:bootstrap --prefix server` with the production `MONGODB_URI` configured. It creates or resets only `admin@environmental.org` and prints a newly generated temporary password once. Public registration always creates an analyst account.

The separate `/admin` portal is restricted to administrators. Its user directory uses server-side search and pagination (25 records per page by default; API page sizes are capped at 100), while audit and telemetry data load only when their respective views are opened.

---

## 7. Automated Testing Suite

The application includes mathematical verification tests and integration tests. Run them using:

```bash
cd server
npm test
```

The model and calculation checks can be run without a MongoDB instance:
```bash
npm test -- --runTestsByPath tests/calculation.test.js tests/predictionModel.test.js
```

### Actual Test Results
```
PASS tests/api.test.js
  Heavy Metal Pollution API Integration Suite
    √ GET /api/health should return HEALTHY and connected database status
    √ POST /api/auth/login should authenticate analyst and return JWT token
    √ POST /api/auth/login should authenticate admin and return JWT token
    √ GET /api/auth/me should return current user details with valid token
    √ GET /api/auth/me should reject request without token (401)
    √ GET /api/samples should retrieve paginated water samples list
    √ POST /api/samples should create new sample with validation and unit conversion
    √ GET /api/standards should list official WHO and BIS standards
    √ GET /api/dashboard/summary should return computed environmental metrics
    √ GET /api/dashboard/trends should return timeline data and metal averages
    √ POST /api/standards should restrict standard creation to admin (403 for analyst)

PASS tests/calculation.test.js
  Heavy Metal Pollution Calculation Engine
    Unit Conversions and Validation
      √ correctly normalizes standard units to mg/L
      √ rejects negative concentration values
      √ rejects non-numeric values and null/undefined
      √ rejects unsupported units
    HPI Calculation Engine (Prasad & Bose 2001 formulation)
      √ calculates exact verified manual HPI test case
      √ correctly flags High Pollution when concentrations exceed critical limits
      √ correctly handles missing reference standards gracefully
      √ throws error if no measurements match reference standards
    HEI Calculation Engine (Edet & Offiong 2002 formulation)
      √ calculates exact verified manual HEI test case
      √ classifies High Heavy Metal Pollution when HEI > 20
    performFullAssessment
      √ produces comprehensive combined assessment and standard snapshot

Test Suites: 2 passed, 2 total
Tests:       22 passed, 22 total
```

Focused model and calculation verification after integrating the notebook model: **14 tests passed across 2 suites**.

---

## 8. Responsible-Use & Environmental Screening Disclaimer

> **IMPORTANT SCIENTIFIC NOTICE:**  
> The Heavy Metal Pollution Index (HPI) and Heavy Metal Evaluation Index (HEI) implemented in this software are numerical screening and environmental surveillance tools. They aggregate laboratory measurements to prioritize water sources requiring regulatory attention. They are not substitutes for clinical toxicology assessments or certified municipal laboratory validation.  
> The application analyzes user-supplied laboratory measurements; it does not claim direct sensor hardware measurement of heavy metals. In accordance with environmental monitoring standards, demonstration samples are visibly marked as synthetic demo data.

---

## 9. License

This project is licensed under the MIT License — open-source for scientific research and environmental protection.
