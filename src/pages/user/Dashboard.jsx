import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import diseaseService from '../../services/diseaseService'
import reportService from '../../services/reportService'
import { GENERAL_ANALYSIS_DISEASE } from '../../utils/constants'

export default function Dashboard() {
  const navigate = useNavigate()
  const [diseases, setDiseases] = useState([])
  const [recentReports, setRecentReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false

    Promise.allSettled([diseaseService.getDiseases(), reportService.getReports()]).then((results) => {
      if (ignore) {
        return
      }

      if (results[0].status === 'fulfilled') {
        setDiseases(results[0].value.data.diseases || [])
      }

      if (results[1].status === 'fulfilled') {
        setRecentReports((results[1].value.data.reports || []).slice(0, 3))
      }

      setLoading(false)
    })

    return () => {
      ignore = true
    }
  }, [])

  return (
    <Layout>
      <div className="container dashboard-stack">
        <section className="surface-card">
          <span className="eyebrow">Dashboard</span>
          <h1>Select a disease to begin your report flow.</h1>
          <p>
            Choose one of the supported diseases below to open the form page. Your recent reports
            stay available from history, and the floating chatbot can help throughout the process.
          </p>
        </section>

        <section className="surface-card">
          <div className="section-header">
            <div>
              <h2>Select Disease</h2>
              <p>Cancer, Allergy, Malaria, Diabetes, HIV, and AIDS are available.</p>
            </div>
          </div>

          <div className="disease-grid">
            {(diseases.length ? diseases : ['Cancer', 'Allergy', 'Malaria', 'Diabetes', 'HIV', 'AIDS']).map((disease) => (
              <button
                key={disease}
                type="button"
                className="disease-card"
                onClick={() => navigate(`/assessment/${encodeURIComponent(disease)}`)}
              >
                <span>{disease}</span>
                <small>Open form</small>
              </button>
            ))}
          </div>

          <div className="dashboard-special-analysis">
            <span className="eyebrow">Advanced Analysis</span>
            <h3>Analyze any disease and my condition</h3>
            <p>
              Upload a photo or medical report, describe your symptoms, and let the AI review the
              combined information to suggest likely condition areas and next steps.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate(`/assessment/${encodeURIComponent(GENERAL_ANALYSIS_DISEASE)}`)}
            >
              Start General Analysis
            </button>
          </div>
        </section>

        <section className="surface-card">
          <div className="section-header">
            <div>
              <h2>Recent Reports</h2>
              <p>Quick access to your latest results and risk summaries.</p>
            </div>
          </div>

          {loading ? (
            <p>Loading dashboard data...</p>
          ) : recentReports.length ? (
            <div className="history-grid">
              {recentReports.map((report) => (
                <article key={report._id} className="history-card">
                  <strong>{report.disease}</strong>
                  <span>Score: {report.aiAnalysis?.score ?? 0}%</span>
                  <span>Risk: {report.aiAnalysis?.riskLevel || 'Pending'}</span>
                  <button type="button" className="secondary-button" onClick={() => navigate(`/report/${report._id}`)}>
                    View Report
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p>No reports yet. Pick a disease above to generate your first one.</p>
          )}
        </section>
      </div>
    </Layout>
  )
}
