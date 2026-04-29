// src/context/WsContext.jsx
// Manages one WebSocket connection per logged-in user.
// Delivers real-time appointment events to any subscriber.

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'

const WsContext = createContext(null)

export function WsProvider({ children }) {
  const { user, token } = useAuth()
  const wsRef = useRef(null)
  // List of { id, event, payload, ts } notification objects
  const [notifications, setNotifications] = useState([])

  const pushNotif = useCallback((msg) => {
    setNotifications(prev => [
      { id: Date.now(), ...msg },
      ...prev.slice(0, 49), // keep latest 50
    ])
  }, [])

  const clearNotif = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  useEffect(() => {
    if (!user || !token) return

    // Build WebSocket URL — use relative path so vite proxy works
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const host  = window.location.host
    const url   = `${proto}://${host}/ws/${user.id}?token=${token}`

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => console.log('[WS] connected')

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        console.log('[WS] message', data)
        pushNotif(data)
      } catch { /* ignore non-JSON pings */ }
    }

    ws.onclose = (e) => {
      console.log('[WS] closed', e.code)
    }

    ws.onerror = (err) => console.warn('[WS] error', err)

    // Heartbeat ping every 25s to keep connection alive
    const ping = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send('ping')
    }, 25_000)

    return () => {
      clearInterval(ping)
      ws.close()
    }
  }, [user, token, pushNotif])

  return (
    <WsContext.Provider value={{ notifications, clearNotif }}>
      {children}
    </WsContext.Provider>
  )
}

export function useWs() {
  return useContext(WsContext)
}
