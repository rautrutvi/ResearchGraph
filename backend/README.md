# ResearchGraph Backend (FastAPI + MySQL / SQLite)

FastAPI REST backend built for the **Researchdb** (`RESEARCHGRAPH DATABASE`) schema.

## Features

- **MySQL primary + SQLite fallback**: Connects to MySQL (`Researchdb`) via `pymysql`, or automatically falls back to a local SQLite database (`researchgraph.db`) for zero-setup local testing.
- **Full CRUD across all tables**:
  - `workspaces` (`/api/workspaces`, `/api/workspaces/{id}/graph`)
  - `research_groups` (`/api/groups`)
  - `nodes` (`/api/nodes`, `/api/nodes/positions`, `/api/nodes/search`)
  - `edges` (`/api/edges`)
  - `tags` (`/api/tags`)
  - `notes` (`/api/notes`)
  - `agent_runs` (`/api/agent-runs`)
  - `agent_scores` & `score_history` (`/api/agent-scores`, `/api/score-history`)
  - `memory` (`/api/memory`)
  - `events` (`/api/events`)
- **Automatic search index sync**: Creating, updating, or deleting nodes, notes, or tags keeps `node_search` updated automatically (uses `MATCH ... AGAINST` on MySQL and `ILIKE` on SQLite).

## Setup

1. Install dependencies:
```powershell
pip install -r requirements.txt
```
2. Configure environment variables (optional — copy `.env.example` to `.env`):
- Set `DB_BACKEND=mysql` (or `auto`) and your `MYSQL_*` credentials to use MySQL Workbench's `Researchdb`.
- You can load the schema in MySQL Workbench using [`sql/researchdb.sql`](sql/researchdb.sql).
3. Run the API server:
```powershell
uvicorn app.main:app --reload
```
4. Open interactive Swagger docs at `http://127.0.0.1:8000/docs`.

## Running Tests

```powershell
pytest
```
