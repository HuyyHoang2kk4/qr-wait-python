import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine
from app.core.exceptions import register_exception_handlers
from app.core.websocket import ws_manager
from app.modules.analytics.router import router as analytics_router
from app.modules.display.router import router as display_router
from app.modules.iam.router import auth_router, users_router
from app.modules.noshow.scheduler import start_noshow_scheduler, stop_noshow_scheduler
from app.modules.organization.router import branches_router, org_router
from app.modules.qr.router import router as qr_router
from app.modules.queue.router import counters_router, queues_router
from app.modules.ticket.public_router import router as public_ticket_router
from app.modules.ticket.staff_router import router as staff_ticket_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Vòng đời ứng dụng: bật bộ đếm giờ No-Show 15s khi khởi động, đóng kết nối DB khi tắt server."""
    start_noshow_scheduler()
    try:
        yield
    finally:
        stop_noshow_scheduler()
        await engine.dispose()


def create_app() -> FastAPI:
    docs_url = "/docs" if settings.APP_ENV == "dev" else None
    redoc_url = "/redoc" if settings.APP_ENV == "dev" else None

    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        docs_url=docs_url,
        redoc_url=redoc_url,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    # Gắn đường dẫn API của các module M1 - M10 (tạm dừng M11 Open API & Webhooks theo phạm vi)
    app.include_router(auth_router)
    app.include_router(users_router)
    app.include_router(org_router)
    app.include_router(branches_router)
    app.include_router(queues_router)
    app.include_router(counters_router)
    app.include_router(qr_router)
    app.include_router(public_ticket_router)
    app.include_router(staff_ticket_router)
    app.include_router(display_router)
    app.include_router(analytics_router)

    @app.get("/health", tags=["Health"])
    async def health_check() -> dict[str, str]:
        """Kiểm tra server đang sống."""
        return {"status": "ok"}

    @app.websocket("/ws-qrwait")
    async def websocket_endpoint(websocket: WebSocket) -> None:
        """Cổng WebSocket thời gian thực (/ws-qrwait) nhận lệnh đăng ký kênh dạng JSON."""
        await ws_manager.connect(websocket)
        try:
            while True:
                raw_msg = await websocket.receive_text()
                data = json.loads(raw_msg)
                action = data.get("action")
                topic = data.get("topic")
                if action == "subscribe" and isinstance(topic, str):
                    ws_manager.subscribe(websocket, topic)
                elif action == "unsubscribe" and isinstance(topic, str):
                    ws_manager.unsubscribe(websocket, topic)
                elif action == "ping":
                    await websocket.send_text('{"action":"pong"}')
        except WebSocketDisconnect:
            ws_manager.disconnect(websocket)
        except Exception:
            ws_manager.disconnect(websocket)

    return app


app = create_app()
