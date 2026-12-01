# QR Wait — Skeleton Project (`srcs/`)

Monorepo skeleton được khởi tạo bám sát [Detailed_Design_QR_Wait.md](../docs/DetailedDesign/Detailed_Design_QR_Wait.md), [SRS_QR_Wait.md](../docs/SRS/SRS_QR_Wait.md) và [BRD_QR_Wait.md](../docs/BRD/BRD_QR_Wait.md).

## Cấu trúc chính

- `backend/`: Python 3.12+ **FastAPI** Modular Monolith (`M1`–`M10`), **SQLAlchemy 2.0 Async** (`asyncpg`), **Alembic** (`0001_init`), **Native WebSocket** (`/ws-qrwait`), **`cachetools.TTLCache`**, **APScheduler**, **pytest**.
- `frontend/`: **React 18** + **TypeScript** + **Vite** + **TailwindCSS** PWA (`SCR-01`–`SCR-11`, Light Mode mặc định + Dark Mode toggle, Native `WebSocket` client, Audio Queue Ding Dong + TTS).
- `docker-compose.yml`: PostgreSQL 15 + pgAdmin 4 cho phát triển cục bộ.

## Chạy cục bộ (Tham khảo)

```bash
# 1. Khởi chạy PostgreSQL 15 + pgAdmin 4
docker compose up -d

# 2. Backend (tạo virtualenv Python 3.12+ và cài dependencies)
cd backend
cp ../.env.example .env
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# 3. Frontend
cd ../frontend
npm install
npm run dev
```
