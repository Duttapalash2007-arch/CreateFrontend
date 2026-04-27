import { createContext, useState, useCallback } from 'react'

export const ChatContext = createContext()

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [chatHistory, setChatHistory] = useState([])

  const addMessage = useCallback((message) => {
    setMessages((prev) => [...prev, message])
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  const sendMessage = useCallback(async (content) => {
    setIsLoading(true)
    addMessage({
      id: Date.now(),
      sender: 'user',
      content,
      timestamp: new Date()
    })
    // Handle API call to chatbot service
    setIsLoading(false)
  }, [addMessage])

  const value = {
    messages,
    isLoading,
    chatHistory,
    addMessage,
    clearMessages,
    sendMessage
  }

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}
