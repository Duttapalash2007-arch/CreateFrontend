import Layout from '../../components/layout/Layout'

export default function ChatPage() {
  return (
    <Layout>
      <div className="container narrow-stack">
        <section className="surface-card">
          <span className="eyebrow">Chatbot</span>
          <h1>Use the floating assistant from any user page.</h1>
          <p>
            The chatbot opens from the bottom-right corner and can use your latest report for
            context when available.
          </p>
        </section>
      </div>
    </Layout>
  )
}
