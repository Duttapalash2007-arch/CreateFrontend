import { useState } from 'react'
import Button from '../common/Button'

export default function ChatInput({ onSendMessage, disabled = false }) {
  const [message, setMessage] = useState('')

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message)
      setMessage('')
    }
  }

  return (
    <div style={{
      display: 'flex',
      gap: 'var(--spacing-md)',
      marginTop: 'var(--spacing-lg)'
    }}>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        placeholder="Type your message..."
        className="input-field"
        disabled={disabled}
      />
      <Button onClick={handleSend} disabled={disabled}>
        Send
      </Button>
    </div>
  )
}
