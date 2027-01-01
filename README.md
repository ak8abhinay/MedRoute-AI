# MedRoute-AI

**AI-assisted emergency dispatch and ambulance routing with real-time fleet tracking.**

MedRoute-AI is an emergency response coordination platform that helps dispatchers evaluate available ambulances, recommend suitable hospitals, and monitor ambulance movement. It combines a React dashboard, a Node.js API, road-network routing, and machine-learning-based candidate scoring.

[![GitHub stars](https://img.shields.io/github/stars/ak8abhinay/MedRoute-AI?style=flat)](https://github.com/ak8abhinay/MedRoute-AI/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ak8abhinay/MedRoute-AI?style=flat)](https://github.com/ak8abhinay/MedRoute-AI/network)
[![GitHub issues](https://img.shields.io/github/issues/ak8abhinay/MedRoute-AI?style=flat)](https://github.com/ak8abhinay/MedRoute-AI/issues)
[![Top language](https://img.shields.io/github/languages/top/ak8abhinay/MedRoute-AI?style=flat)](https://github.com/ak8abhinay/MedRoute-AI)

## Live demo

## Ambulance Movement Demo

The following demonstration shows the ambulance moving in real time
towards an emergency location using simulated GPS updates.

![Ambulance Movement Demo](docs/assets/ambulance-demo.gif)

| Component | URL |
|---|---|
| Web application | [med-route-ai-delta.vercel.app](https://med-route-ai-delta.vercel.app) |
| Backend API | [medroute-backend-fx2e.onrender.com](https://medroute-backend-fx2e.onrender.com) |
| Backend health | [Check API health](https://medroute-backend-fx2e.onrender.com/api/health) |
| ML service | [medroute-ml-service.onrender.com](https://medroute-ml-service.onrender.com) |
| OSRM routing | [medroute-osrm.onrender.com](https://medroute-osrm.onrender.com) |

## Key features

- Patient-facing emergency request and tracking flow.
- Staff authentication and role-protected dispatch operations.
- Ambulance suitability scoring and automated candidate selection.
- Hospital recommendations based on route duration, emergency severity, specialty match, and available beds.
- OSRM-powered road-route calculation with route lines and ETA estimates displayed on the map.
- Dockerized OSRM routing service, with its container image hosted on Docker Hub for deployment and reproducible setup.
- Interactive ambulance, emergency, hospital, and patient-location maps using React Leaflet and OpenStreetMap tiles.
- Location search using Nominatim to convert place names into coordinates within the configured Hyderabad service area.
- Live ambulance location updates on the dashboard using Socket.IO.
- Ambulance, hospital, emergency, and medical crew management.
- GPS simulation for testing dispatch and tracking workflows.

## Architecture

![MedRoute-AI system architecture](./architecture.svg)

The GPS simulator runs as a separate process (or background worker when hosted). It sends authenticated position updates to the backend through `/api/gps`; the backend persists the latest locations and broadcasts live updates through Socket.IO. The simulator is not part of the React frontend or the API server process.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend and maps | React, Vite, React Router, Leaflet, React Leaflet, OpenStreetMap tiles |
| Geocoding and location search | Nominatim (OpenStreetMap) |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB Atlas, Mongoose |
| Machine learning | Python, FastAPI, scikit-learn, pandas, joblib |
| Routing | OSRM, GeoJSON |
| Containerization | Docker, Docker Hub (OSRM container image) |
| Authentication | JWT, bcrypt |
| Deployment | Vercel (frontend), Render (backend, OSRM and ML service), Docker (OSRM container), Docker Hub (container image); GPS simulator can run as a separate background worker |

## Docker Hub

- **Docker Hub Profile:** [abhinayk08](https://hub.docker.com/u/abhinayk08)
- **OSRM Docker Image:** [medroute-osrm](https://hub.docker.com/r/abhinayk08/medroute-osrm)
- **Image:** `docker.io/abhinayk08/medroute-osrm:v1`

## Containerization and OSRM deployment

OSRM is packaged and run as a Docker container. Docker Hub hosts the OSRM container image so the deployment environment can pull and run it. The backend connects to the running OSRM service through `OSRM_BASE_URL`. The OSRM container runs separately from the Node.js API and the GPS simulator.

## How it works

1. **Emergency intake:** A patient can submit an emergency request through the public flow. Staff can review and confirm requests before dispatch.
2. **Ambulance selection:** The backend filters for available ambulances and checks crew eligibility. It ranks candidates by straight-line proximity, requests OSRM durations for the closest candidates (five by default), and sends those candidates to the ambulance scoring model. Remaining candidates use a straight-line rule-based score.
3. **ML scoring:** The ambulance Random Forest model estimates the existing V1 rule-based suitability score from route duration and whether the ambulance has a known position. The hospital model uses distance penalty, severity, specialty match, and capped available-bed count. These are synthetic-data distillation models, not models validated against real emergency outcomes.
4. **Hospital recommendation:** Operational hospitals with at least one available bed are considered. The closest candidates are evaluated using route duration and hospital suitability scoring; other candidates are scored using straight-line distance. The highest-scoring eligible hospital is recommended.
5. **Location search:** The frontend queries Nominatim when a user submits a place-name search. Results are restricted to the configured Hyderabad service-area bounding box; selecting a result supplies its latitude and longitude to the emergency location flow.
6. **Routing and map display:** The backend requests driving routes from OSRM, which returns road-network distance, duration, and route geometry. The frontend uses React Leaflet to display OpenStreetMap tiles, plot ambulance and emergency locations, and draw the returned route as a polyline in the tracking view. If OSRM is unavailable, the backend uses a Haversine-based straight-line estimate; the fallback is shown as an approximate dashed line. A circuit breaker temporarily skips OSRM after repeated failures.
7. **Live tracking:** The GPS simulator posts ambulance positions to the backend. Positions are stored, the ambulance's latest coordinates are updated, and Socket.IO broadcasts location events to authenticated staff dashboards. Arrival checks advance the emergency workflow when an ambulance reaches the scene or assigned hospital.

**Current limitations:** OSRM routing is not live-traffic-aware. Nominatim place search is bounded to the configured Hyderabad service area. Hospital bed availability is maintained in the application rather than synchronized with hospital systems. The V1 scoring models approximate synthetic rule-generated labels and should not be interpreted as clinical decision systems or evidence of real-world dispatch accuracy.

## Project structure

```text
MedRoute-AI/
├── client/                 # React dashboard and patient interface
├── server/
│   ├── controllers/        # API request handlers
│   ├── models/             # Mongoose schemas
│   ├── routes/             # REST API routes
│   ├── services/           # Dispatch, scoring, routing, GPS, tracking
│   └── simulator/          # Ambulance GPS simulator
├── ml-service/
│   ├── app/                # FastAPI endpoints and model wrappers
│   ├── models/             # Serialized Random Forest models
│   └── scripts/            # Model training scripts
├── docs/                   # Scoring specifications and project decisions
├── package.json            # Backend dependencies and scripts
└── README.md
```

## API overview

| Route group | Purpose |
|---|---|
| `/api/auth` | Staff login, session lookup, and admin-managed registration |
| `/api/public` | Public emergency requests and token-based tracking |
| `/api/emergencies` | Emergency review, confirmation, and status operations |
| `/api/dispatch` | Dispatch an ambulance for an eligible emergency |
| `/api/ambulances` | Ambulance records and status management |
| `/api/hospitals` | Hospital records and availability management |
| `/api/crew` | Medical crew management |
| `/api/gps` | Ambulance GPS updates and position history |

Core MongoDB models include users, ambulances, emergencies, hospitals, medical crew, GPS records, trips, dispatches, and alerts. Staff-only operations are protected by JWT authentication and role checks; simulator requests use a service API key.

## Local setup

### Prerequisites

- Node.js and npm
- Python 3.10+
- MongoDB Atlas or a MongoDB replica set (dispatch uses transactions)
- Docker, if running OSRM locally as a container
- An OSRM instance, local or hosted

### 1. Backend

From the repository root:

```bash
npm install
```

Create a root `.env` file using the variables in [Environment variables](#environment-variables), then start the API:

```bash
npm run dev
```

The backend runs on `http://localhost:5000` by default. The simulator is started separately (see [GPS simulator](#4-gps-simulator-optional-separate-process)).

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
```

Create `client/.env.local`:

```env
VITE_API_BASE=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173`.

### 3. ML service

In a third terminal:

```bash
cd ml-service
python -m venv .venv
```

Activate the environment, then install and run:

```bash
# Linux / macOS
source .venv/bin/activate

# Windows PowerShell
# .venv\Scripts\Activate.ps1

pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend expects the ML service at `http://localhost:8000` unless `ML_SERVICE_URL` is changed. The trained model files under `ml-service/models/` must be present for prediction endpoints to load successfully.

### 4. GPS simulator (optional, separate process)

The simulator is a separate Node.js process. It can run locally in its own terminal or be hosted independently as a background worker. It does not need to be bundled into the frontend or started inside the API server. With the backend running and `SERVICE_API_KEY` configured, start it from the repository root:

```bash
node server/simulator/index.js
```

## Environment variables

Use placeholder values locally. Keep `.env` files and secrets out of version control.

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret (at least 32 characters) |
| `JWT_EXPIRES_IN` | Token lifetime |
| `SERVICE_API_KEY` | Simulator-to-backend authentication |
| `PORT` | Backend port; defaults to `5000` |
| `FRONTEND_URL` | Allowed Socket.IO frontend origin |
| `ML_SERVICE_URL` | FastAPI service URL; defaults to `http://localhost:8000` |
| `ML_TIMEOUT_MS` | ML request timeout |
| `OSRM_BASE_URL` | OSRM base URL; defaults to `http://localhost:5001` |
| `OSRM_TIMEOUT_MS` | OSRM request timeout |
| `DISPATCH_ROUTE_CANDIDATES` | Ambulance candidates routed before scoring |
| `HOSPITAL_ROUTE_CANDIDATES` | Hospital candidates routed before scoring |
| `OSRM_SCORING_CONCURRENCY` | Concurrent route lookups during scoring |
| `ARRIVAL_THRESHOLD_METERS` | GPS arrival-detection radius |
| `ON_SCENE_TIME_MS` | On-scene timer duration |
| `HOSPITAL_RETRY_INTERVAL_MS` | Hospital recommendation retry interval |
| `PUBLIC_REQUESTS_PER_HOUR` | Public emergency request rate limit |
| `LOG_LEVEL` | Backend logging level |
| `BACKEND_URL` | Simulator backend URL |
| `SOCKET_URL` | Simulator Socket.IO URL |
| `SIMULATOR_SPEED_MULTIPLIER` | Simulator movement multiplier |
| `SIMULATOR_TICK_INTERVAL_MS` | Simulator movement tick interval |
| `SIMULATOR_REFRESH_INTERVAL_MS` | Simulator fleet refresh interval |
| `VITE_API_BASE` | Frontend backend API base URL |
| `VITE_SOCKET_URL` | Frontend Socket.IO URL |

Example root `.env`:

```env
MONGO_URI=<mongodb-connection-string>
JWT_SECRET=<at-least-32-character-secret>
JWT_EXPIRES_IN=<token-lifetime>
SERVICE_API_KEY=<simulator-api-key>
FRONTEND_URL=http://localhost:5173
ML_SERVICE_URL=http://localhost:8000
OSRM_BASE_URL=http://localhost:5001
```

## Future improvements

- Integrate live traffic data for more realistic ETAs.
- Connect hospital systems for automatically refreshed bed and capability data.
- Evaluate future scoring models using real, appropriately governed operational data.
- Expand ambulance capability and crew suitability matching.

## Author

**Abhinay Kakunuri** · [GitHub](https://github.com/ak8abhinay)
