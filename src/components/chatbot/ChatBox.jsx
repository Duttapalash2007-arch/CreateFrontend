export default function ChatBox({ messages, loading = false }) {
  return (
    <div style={{
      backgroundColor: 'var(--color-white)',
      borderRadius: 'var(--border-radius-lg)',
      padding: 'var(--spacing-lg)',
      height: '400px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-md)'
    }}>
      {messages.map((msg, index) => (
        <div key={index} style={{
          textAlign: msg.sender === 'user' ? 'right' : 'left'
        }}>
          <div style={{
            display: 'inline-block',
            backgroundColor: msg.sender === 'user' ? 'var(--color-primary)' : 'var(--color-secondary-bg)',
            color: msg.sender === 'user' ? 'var(--color-light-text)' : 'var(--color-dark-text)',
            padding: 'var(--spacing-md)',
            borderRadius: 'var(--border-radius-lg)',
            maxWidth: '70%'
          }}>
            {msg.text}
          </div>
        </div>
      ))}
      {loading && <div style={{ textAlign: 'center' }}>Typing...</div>}
    </div>
  )
}
