# app/utils/websocket_manager.py
# Manages active WebSocket connections grouped by doctor_id
# Used to push real-time appointment notifications

from typing import Dict, List
from fastapi import WebSocket
import json


class ConnectionManager:
    def __init__(self):
        # Map: doctor_user_id → list of active websocket connections
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections.setdefault(user_id, []).append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        conns = self.active_connections.get(user_id, [])
        if websocket in conns:
            conns.remove(websocket)

    async def send_to_user(self, user_id: int, message: dict):
        """Send a JSON message to all connections belonging to a user."""
        conns = self.active_connections.get(user_id, [])
        dead = []
        for ws in conns:
            try:
                await ws.send_text(json.dumps(message))
            except Exception:
                dead.append(ws)
        # Clean up dead connections
        for ws in dead:
            conns.remove(ws)

    async def broadcast(self, message: dict):
        """Broadcast to every connected user."""
        for user_id in list(self.active_connections.keys()):
            await self.send_to_user(user_id, message)


# Singleton instance shared across the app
manager = ConnectionManager()
