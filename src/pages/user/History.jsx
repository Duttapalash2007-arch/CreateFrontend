import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import reportService from '../../services/reportService'
import { formatDate } from '../../utils/helpers'

export default function History() {
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false

    reportService
      .getReports()
      .then((response) => {
        if (!ignore) {
          setReports(response.data.reports || [])
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  return (
    <Layout>
      <div className="container">
        <section className="surface-card">
          <span className="eyebrow">History</span>
          <h1>Past reports</h1>
          <p>Review previously generated reports and reopen them at any time.</p>
        </section>

        <section className="history-grid">
          {loading ? (
            <div className="surface-card">Loading report history...</div>
          ) : reports.length ? (
            reports.map((report) => (
              <article key={report._id} className="history-card">
                <strong>{report.disease}</strong>
                <span>{formatDate(report.createdAt)}</span>
                <span>Score: {report.aiAnalysis?.score ?? 0}%</span>
                <span>Risk: {report.aiAnalysis?.riskLevel || 'Pending'}</span>
                <div className="history-card__actions">
                  <button type="button" className="primary-button" onClick={() => navigate(`/report/${report._id}`)}>
                    Open
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      const downloadUrl = reportService.getDownloadUrl(report)
                      if (downloadUrl) {
                        window.open(downloadUrl, '_blank', 'noopener,noreferrer')
                      } else {
                        navigate(`/report/${report._id}`)
                      }
                    }}
                  >
                    PDF
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="surface-card">No reports yet. Start from the dashboard to create one.</div>
          )}
        </section>
      </div>
    </Layout>
  )
}
