import json
from collections import defaultdict
from typing import Any, Dict, Set

from fastapi import WebSocket


class ConnectionManager:
    """In-memory Native WebSocket Pub/Sub manager for /ws-qrwait.

    Topics matching Detailed Design Section 4.4:
    - /topic/ticket/{ticketId}
    - /topic/queue/{queueId}
    - /topic/branch/{branchId}/tv
    - /topic/staff/{branchId}
    """

    def __init__(self) -> None:
        self._topics: Dict[str, Set[WebSocket]] = defaultdict(set)
        self._socket_topics: Dict[WebSocket, Set[str]] = defaultdict(set)

    async def connect(self, websocket: WebSocket) -> None:
        """Accept incoming WebSocket handshake."""
        await websocket.accept()

    def disconnect(self, websocket: WebSocket) -> None:
        """Clean up all topic subscriptions when client disconnects."""
        topics = self._socket_topics.pop(websocket, set())
        for topic in topics:
            self._topics[topic].discard(websocket)
            if not self._topics[topic]:
                self._topics.pop(topic, None)

    def subscribe(self, websocket: WebSocket, topic: str) -> None:
        """Subscribe a client socket to a specific topic channel.

        TODO:
        1. Validate topic format (whitelist /topic/ticket/*, /topic/queue/*, /topic/branch/*/tv, /topic/staff/*).
        2. For /topic/staff/{branchId}, optionally validate JWT query/auth frame.
        """
        self._topics[topic].add(websocket)
        self._socket_topics[websocket].add(topic)

    def unsubscribe(self, websocket: WebSocket, topic: str) -> None:
        self._topics[topic].discard(websocket)
        self._socket_topics[websocket].discard(topic)

    async def broadcast(self, topic: str, payload: Dict[str, Any]) -> None:
        """Broadcast JSON payload to all subscribers of `topic`.

        CRITICAL: Services MUST only invoke this AFTER `await db.commit()` succeeds
        (After-Commit WebSocket principle in Detailed Design Section 3.1).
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
