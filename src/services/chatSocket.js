import { io } from 'socket.io-client'
import { API_BASE_URL } from './api'

const SOCKET_EVENTS = {
  CHAT_MESSAGE: 'chatMessage',
  CHAT_RESPONSE: 'chatResponse',
  ERROR: 'error'
}

const REQUEST_TIMEOUT_MS = 20000

let chatSocket
let currentToken

const normalizeUrl = (url) => url.replace(/\/+$/, '')

const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return normalizeUrl(import.meta.env.VITE_SOCKET_URL)
  }

  if (API_BASE_URL.startsWith('http')) {
    return new URL(API_BASE_URL).origin
  }

  if (import.meta.env.DEV) {
    return 'http://localhost:5000'
  }

  return window.location.origin
}

export const connectChatSocket = () => {
  const token = localStorage.getItem('authToken')

  if (!token) {
    return null
  }

  if (chatSocket && currentToken === token) {
    if (!chatSocket.connected) {
      chatSocket.connect()
    }

    return chatSocket
  }

  if (chatSocket) {
    chatSocket.disconnect()
  }

  currentToken = token
  chatSocket = io(getSocketUrl(), {
    auth: { token },
    autoConnect: true,
    transports: ['websocket', 'polling']
  })

  return chatSocket
}

export const subscribeToChatSocket = ({ onConnect, onDisconnect, onConnectError } = {}) => {
  const socket = connectChatSocket()

  if (!socket) {
    return () => {}
  }

  if (onConnect) {
    socket.on('connect', onConnect)
  }

  if (onDisconnect) {
    socket.on('disconnect', onDisconnect)
  }

  if (onConnectError) {
    socket.on('connect_error', onConnectError)
  }

  return () => {
    if (onConnect) {
      socket.off('connect', onConnect)
    }

    if (onDisconnect) {
      socket.off('disconnect', onDisconnect)
    }

    if (onConnectError) {
      socket.off('connect_error', onConnectError)
    }
  }
}

export const sendChatSocketMessage = ({ message, reportId }) =>
  new Promise((resolve, reject) => {
    const socket = connectChatSocket()

    if (!socket) {
      reject(new Error('Authentication is required for chat.'))
      return
    }

    const requestId = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    const cleanup = () => {
      clearTimeout(timeoutId)
      socket.off(SOCKET_EVENTS.CHAT_RESPONSE, handleResponse)
      socket.off(SOCKET_EVENTS.ERROR, handleError)
      socket.off('connect_error', handleConnectError)
    }

    const handleResponse = (payload = {}) => {
      if (payload.requestId !== requestId) {
        return
      }

      cleanup()
      resolve(payload)
    }

    const handleError = (payload = {}) => {
      if (payload.requestId && payload.requestId !== requestId) {
        return
      }

      cleanup()
      reject(new Error(payload.message || 'Realtime chat failed.'))
    }

    const handleConnectError = (error) => {
      cleanup()
      reject(error instanceof Error ? error : new Error('Realtime chat is unavailable right now.'))
    }

    const timeoutId = window.setTimeout(() => {
      cleanup()
      reject(new Error('Realtime chat timed out.'))
    }, REQUEST_TIMEOUT_MS)

    socket.on(SOCKET_EVENTS.CHAT_RESPONSE, handleResponse)
    socket.on(SOCKET_EVENTS.ERROR, handleError)
    socket.on('connect_error', handleConnectError)

    socket.emit(SOCKET_EVENTS.CHAT_MESSAGE, {
      requestId,
      reportId,
      message
    })
  })

export const disconnectChatSocket = () => {
  if (!chatSocket) {
    return
  }

  chatSocket.disconnect()
  chatSocket = null
  currentToken = null
}
