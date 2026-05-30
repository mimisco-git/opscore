# OpsCore: Self-Healing Enterprise Operations

A multi-agent incident response system built with Band, AI/ML API, FastAPI, and React.

## Architecture

```
Incident Trigger
      |
      v
[Triage Agent]        -- Band room created, agents recruited dynamically
      |
      v
[Diagnosis Agent]     -- Root cause analysis, shares findings via Band
      |
      v
[Impact Agent]        -- Business impact + SLA breach calculation
      |
      v
[Resolution Agent]    -- Fix options ranked by speed vs risk
      |
      v
[Escalation Agent]    -- Human loop-in OR auto-resolve decision
      |
      v
[Post-Mortem Agent]   -- Documentation + runbook update via Band
```

## Setup

### 1. Clone and install backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in your Band API key and AI/ML API key
```

### 3. Run the backend

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### 4. Install and run frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173
Backend runs on http://localhost:8000

## Demo Scenarios

Three pre-loaded scenarios for judging demo:

1. **Payment Gateway Down** - $40k/min revenue loss, agents diagnose + escalate
2. **Compliance Breach Detected** - Policy + legal agents convene automatically
3. **Key Vendor Offline** - Procurement + ops agents find alternatives

Trigger any scenario from the dashboard UI.

## Tech Stack

- Backend: Python, FastAPI, Band SDK, AI/ML API
- Frontend: React, Vite, Tailwind CSS
- Coordination: Band (multi-agent rooms)
- AI Models: AI/ML API (different models per agent role)
- Deploy: Railway (one-click)
