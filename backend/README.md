# Optional Backend Boundary (`backend/`)

> **Important:** **System Design Canvas v1.0.0 runs 100% in the browser (`frontend/`) without any backend server, database, or API keys.** You do **not** need to run or deploy `backend/` to use or publish the v1 application.

---

## Why This Directory Exists

Per `docs/decisions.md`, `backend/` is a clean, decoupled boundary reserved for optional local schema verification and future v2 capabilities (such as workspace file sync, team sharing, or server-side validation) without coupling server dependencies into the static frontend.

- **Zero database**
- **Zero secrets or credentials**
- **Shared contract:** Mirrors `schemaVersion: "1.0.0"` from [`frontend/src/types/diagram.ts`](../frontend/src/types/diagram.ts) and [`docs/project-format.md`](../docs/project-format.md) using Pydantic v2 models.

---

## Endpoints

| Method & Path | Purpose |
| :--- | :--- |
| `GET /health` | Returns service health and supported `schemaVersion` (`"1.0.0"`). |
| `POST /api/v1/validate` | Validates a `SystemDesignProject` v1.0.0 JSON payload (including `type`/`kind` alignment, finite numbers, and edge endpoint references). |
| `GET /api/v1/schema` | Returns the generated JSON Schema for `SystemDesignProject` v1.0.0. |

---

## Optional Local Setup

### Prerequisites
- Python `3.11+`

### 1. Create a virtual environment and install dependencies

From the `backend/` directory:

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Start the optional FastAPI server

```bash
uvicorn main:app --reload --port 8000
```

Interactive OpenAPI docs will be available at `http://127.0.0.1:8000/docs`.

---

## Quick Verification Examples

**Health check:**
```bash
curl http://127.0.0.1:8000/health
```

**Fetch JSON Schema:**
```bash
curl http://127.0.0.1:8000/api/v1/schema
```

**Validate an exported project file:**
```bash
curl -X POST http://127.0.0.1:8000/api/v1/validate \
  -H "Content-Type: application/json" \
  -d @path/to/your-project.json
```
