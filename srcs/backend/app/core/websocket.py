import json
from collections import defaultdict
from typing import Any, Dict, Set

from fastapi import WebSocket


class ConnectionManager:
    """Bộ quản lý kết nối WebSocket thời gian thực tại đường dẫn /ws-qrwait.

    Các kênh phát tin (theo Thiết kế chi tiết Mục 4.4):
    - /topic/ticket/{ticketId}    : Gửi riêng cho điện thoại khách đang chờ
    - /topic/queue/{queueId}      : Cập nhật tiến độ chung của hàng chờ
    - /topic/branch/{branchId}/tv : Phát lệnh gọi số & đổi QR lên màn hình TV
    - /topic/staff/{branchId}     : Đồng bộ danh sách chờ & xác nhận khách tới cho nhân viên
    """

    def __init__(self) -> None:
        self._topics: Dict[str, Set[WebSocket]] = defaultdict(set)
        self._socket_topics: Dict[WebSocket, Set[str]] = defaultdict(set)

    async def connect(self, websocket: WebSocket) -> None:
        """Chấp nhận kết nối WebSocket mới từ trình duyệt."""
        await websocket.accept()

    def disconnect(self, websocket: WebSocket) -> None:
        """Dọn dẹp toàn bộ kênh đã đăng ký khi người dùng tắt trang web hoặc rớt mạng."""
        topics = self._socket_topics.pop(websocket, set())
        for topic in topics:
            self._topics[topic].discard(websocket)
            if not self._topics[topic]:
                self._topics.pop(topic, None)

    def subscribe(self, websocket: WebSocket, topic: str) -> None:
        """Đăng ký cho một trình duyệt lắng nghe tin nhắn của một kênh (topic).

        CẦN LÀM THÊM (bảo mật):
        1. Kiểm tra định dạng topic hợp lệ (/topic/ticket/*, /topic/queue/*, /topic/branch/*/tv, /topic/staff/*).
        2. Với kênh nhân viên /topic/staff/{branchId}, có thể kiểm tra thêm JWT nếu cần.
        """
        self._topics[topic].add(websocket)
        self._socket_topics[websocket].add(topic)

    def unsubscribe(self, websocket: WebSocket, topic: str) -> None:
        """Hủy đăng ký lắng nghe kênh."""
        self._topics[topic].discard(websocket)
        self._socket_topics[websocket].discard(topic)

    async def broadcast(self, topic: str, payload: Dict[str, Any]) -> None:
        """Phát tin nhắn JSON tới tất cả thiết bị đang theo dõi kênh `topic`.

        QUAN TRỌNG: Trong các file Service, CHỈ ĐƯỢC gọi hàm này SAU KHI `await db.commit()`
        thành công, để đảm bảo khi màn hình nhận tin và gọi lại API thì dữ liệu đã nằm sẵn trong DB.
        """
        subscribers = list(self._topics.get(topic, ()))
        if not subscribers:
            return
        message = json.dumps({"topic": topic, "payload": payload}, default=str)
        dead_sockets: list[WebSocket] = []
        for ws in subscribers:
            try:
                await ws.send_text(message)
            except Exception:
                dead_sockets.append(ws)
        for ws in dead_sockets:
            self.disconnect(ws)


ws_manager = ConnectionManager()
