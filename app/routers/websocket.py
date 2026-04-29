# app/routers/websocket.py
# WebSocket endpoint for real-time notifications

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.utils.websocket_manager import manager
from app.utils.auth import decode_token
from app.utils.logger import app_logger

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: int,
    token: str = Query(...),
):
    """
    Connect via WebSocket to receive real-time notifications.
    Auth: pass token as query param ?token=<JWT>
    """
    # Verify token before accepting
    try:
        token_data = decode_token(token)
        if token_data.user_id != user_id:
            await websocket.close(code=4001)
            return
    except Exception:
        await websocket.close(code=4001)
        return

    await manager.connect(websocket, user_id)
    app_logger.info(f"WebSocket connected: user_id={user_id}")
    try:
        while True:
            # Keep connection alive; client can also send pings
            data = await websocket.receive_text()
            # Echo back as a simple ping/pong
            await websocket.send_text(f"echo: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
        app_logger.info(f"WebSocket disconnected: user_id={user_id}")
