# How to Run TrafficFlow

## Backend (FastAPI)

The frontend talks to the backend at **`http://127.0.0.1:8000`** for API calls and **`ws://127.0.0.1:8000`** for the live analysis WebSocket. The backend must be running for the **Dashboard** (video upload and live analysis) to work.

### 1. Open a terminal and go to the backend folder

```bash
cd c:\Users\ALAKH\TrafficFlow\backend
```

### 2. (Optional) Use a virtual environment

```bash
# Create (first time only)
python -m venv venv

# Activate on Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Activate on Windows (CMD)
.\venv\Scripts\activate.bat
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the backend server

```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

- **URL:** http://127.0.0.1:8000  
- **API docs:** http://127.0.0.1:8000/docs  
- **Port:** Must be **8000** so the frontend can connect.

To confirm it’s running, open http://127.0.0.1:8000 in a browser. You should see something like:  
`{"status":"ok","message":"AI Traffic Optimizer backend is running"}`

---

## Frontend (React + Vite)

### 1. Open another terminal and go to the frontend folder

```bash
cd c:\Users\ALAKH\TrafficFlow\frontend
```

### 2. Install dependencies (first time only)

```bash
npm install
```

### 3. Start the dev server

```bash
npm run dev
```

- Vite will show a URL (e.g. http://localhost:5173). Open that in your browser.

---

## Backend–frontend connection

| What | Where |
|------|--------|
| **REST API** | `frontend/src/pages/Dashboard.jsx` → `fetch('http://127.0.0.1:8000/upload-video-live', ...)` |
| **WebSocket** | Same file → `new WebSocket('ws://127.0.0.1:8000/ws/analyze/${videoId}')` |
| **CORS** | Backend `app.py` uses `CORSMiddleware` with `allow_origins=["*"]`, so the frontend (any port) can call the API. |

**To use the Dashboard (upload + live analysis):**

1. Start the **backend** first (port 8000).  
2. Start the **frontend** (e.g. port 5173).  
3. Go to **Dashboard** in the app and upload an MP4. The frontend will upload to the backend and open a WebSocket for live frame-by-frame results.

If the backend is not running, upload or “Start live analysis” will fail with a connection error.

---

## Quick checklist

- [ ] Backend: `cd backend` → `uvicorn app:app --reload --host 0.0.0.0 --port 8000`
- [ ] Frontend: `cd frontend` → `npm run dev`
- [ ] Open the frontend URL in the browser (e.g. http://localhost:5173)
- [ ] For analysis: use **Dashboard** and upload an MP4 (backend must be running)
