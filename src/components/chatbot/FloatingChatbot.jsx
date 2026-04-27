import { useEffect, useRef, useState } from 'react'
import chatService from '../../services/chatService'
import { sendChatSocketMessage, subscribeToChatSocket } from '../../services/chatSocket'

const defaultMessages = [
  {
    sender: 'ai',
    message: 'Hello. Ask me about your report, how to use this website, or any general question.'
  }
]

export default function FloatingChatbot({ reportId }) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState(defaultMessages)
  const [loading, setLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false)
  const bottomRef = useRef(null)
  const fileInputRef = useRef(null)
  const activeReportId = reportId || localStorage.getItem('lastReportId')

  useEffect(() => {
    if (!activeReportId) {
      setMessages(defaultMessages)
      return
    }

    let ignore = false

    chatService
      .getHistory(activeReportId)
      .then((response) => {
        if (ignore) {
          return
        }

        const history = response.data.chatHistory?.map((entry) => ({
          sender: entry.sender === 'user' ? 'user' : 'ai',
          message: entry.message
        }))

        setMessages(history?.length ? history : defaultMessages)
      })
      .catch(() => {
        if (!ignore) {
          setMessages(defaultMessages)
        }
      })

    return () => {
      ignore = true
    }
  }, [activeReportId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  useEffect(() => {
    const unsubscribe = subscribeToChatSocket({
      onConnect: () => setIsRealtimeConnected(true),
      onDisconnect: () => setIsRealtimeConnected(false),
      onConnectError: () => setIsRealtimeConnected(false)
    })

    return unsubscribe
  }, [])

  const handleSend = async (presetMessage) => {
    const nextMessage = (presetMessage || input).trim()
    if ((!nextMessage && !selectedImage) || loading) {
      return
    }

    const outgoingLabel = selectedImage
      ? `${nextMessage || 'Uploaded an image for analysis'} (${selectedImage.name})`
      : nextMessage
    const imageToSend = selectedImage
    const updatedMessages = [...messages, { sender: 'user', message: outgoingLabel }]
    setMessages(updatedMessages)
    setInput('')
    setSelectedImage(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }

    setLoading(true)

    try {
      if (!imageToSend) {
        const realtimeResponse = await sendChatSocketMessage({
          message: nextMessage,
          reportId: activeReportId || undefined
        })

        setMessages([
          ...updatedMessages,
          {
            sender: 'ai',
            message: realtimeResponse.message || 'Please try again in a moment.'
          }
        ])
      } else {
        const response = await chatService.sendMessage({
          message: nextMessage,
          reportId: activeReportId || undefined,
          image: imageToSend || undefined
        })

        const nextMessages = [...updatedMessages]

        if (response.data.imageSummary) {
          nextMessages.push({
            sender: 'ai',
            message: `Image observation: ${response.data.imageSummary}`
          })
        }

        nextMessages.push({
          sender: 'ai',
          message: response.data.response || 'Please try again in a moment.'
        })

        setMessages(nextMessages)
      }
    } catch (error) {
      if (!imageToSend && nextMessage) {
        try {
          const response = await chatService.sendMessage({
            message: nextMessage,
            reportId: activeReportId || undefined
          })

          setMessages([
            ...updatedMessages,
            {
              sender: 'ai',
              message: response.data.response || 'Please try again in a moment.'
            }
          ])
          setIsRealtimeConnected(false)
          return
        } catch (fallbackError) {
          error = fallbackError
        }
      }

      setMessages([
        ...updatedMessages,
        {
          sender: 'ai',
          message: error.response?.data?.message || error.message || 'I could not process that just now.'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`chat-widget${isOpen ? ' is-open' : ''}`}>
      {isOpen ? (
        <div className="chat-panel">
          <div className="chat-panel__header">
            <div>
              <strong>AI Assistant</strong>
              <small>
                {activeReportId ? 'Live help with your report and website questions' : 'Live help for website and general questions'}
                {isRealtimeConnected ? ' | Realtime connected' : ' | Fallback mode'}
              </small>
            </div>
            <button type="button" className="chat-toggle" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>

          <div className="chat-starters">
            {['How do I use this website?', 'What does my risk level mean?', 'Which doctor should I consult?'].map((starter) => (
              <button key={starter} type="button" onClick={() => handleSend(starter)}>
                {starter}
              </button>
            ))}
          </div>

          <div className="chat-panel__messages">
            {messages.map((item, index) => (
              <div key={`${item.sender}-${index}`} className={`chat-bubble chat-bubble--${item.sender}`}>
                {item.message}
              </div>
            ))}
            {loading ? <div className="chat-bubble chat-bubble--ai">Thinking...</div> : null}
            <div ref={bottomRef} />
          </div>

          <form
            className="chat-panel__composer"
            onSubmit={(event) => {
              event.preventDefault()
              handleSend()
            }}
          >
            <button
              type="button"
              className="chat-attach"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
            >
              Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              accept="image/*"
              onChange={(event) => setSelectedImage(event.target.files?.[0] || null)}
            />
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={selectedImage ? `Photo attached: ${selectedImage.name}` : 'Ask about the website, your report, or anything else'}
            />
            <button type="submit" disabled={loading}>
              Send
            </button>
          </form>
        </div>
      ) : null}

      <button type="button" className="chat-fab" onClick={() => setIsOpen((value) => !value)}>
        Chat
      </button>
    </div>
  )
}
