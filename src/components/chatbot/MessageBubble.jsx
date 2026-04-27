export default function MessageBubble({ message, isUser }) {
  return (
    <div style={{
      textAlign: isUser ? 'right' : 'left',
      marginBottom: 'var(--spacing-md)'
    }}>
      <div style={{
        display: 'inline-block',
        backgroundColor: isUser ? 'var(--color-primary)' : 'var(--color-secondary-bg)',
        color: isUser ? 'var(--color-light-text)' : 'var(--color-dark-text)',
        padding: 'var(--spacing-md) var(--spacing-lg)',
        borderRadius: 'var(--border-radius-lg)',
        maxWidth: '70%',
        wordWrap: 'break-word'
      }}>
        {message}
      </div>
    </div>
  )
}
