import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import RiskBadge from '../components/RiskBadge'

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

function RiskBar({ score }) {
  const color = score >= 65 ? 'bg-green-500' : score >= 35 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="mt-1">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>Risk Score</span>
        <span>{score}/100</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className={`${color} h-2 rounded-full`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

export default function ApplicantStatus() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  function fetchApps() {
    api
      .get('/applications/my')
      .then(({ data }) => setApps(data))
      .catch(() => setError('Failed to load your applications.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchApps() }, [])

  async function handleDelete(appId) {
    if (!window.confirm('Are you sure you want to delete your application? You can submit a new one afterwards.')) return
    setDeleting(true)
    try {
      await api.delete(`/applications/${appId}`)
      setApps([])
    } catch (err) {
      setError(err.response?.data?.detail ?? 'Failed to delete application.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-indigo-700 mb-6">My Applications</h1>

      {apps.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-8 text-center">
          <p className="text-gray-500 mb-4">You have not submitted any applications yet.</p>
          <button
            onClick={() => navigate('/apply')}
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700"
          >
            Apply Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const pred = app.prediction
            const dec = app.decision
            const statusCls = STATUS_COLORS[app.status] ?? 'bg-gray-100 text-gray-800'
            const isPending = app.status === 'pending'

            return (
              <div key={app.id} className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs text-gray-500">Application ID</p>
                    <p className="font-semibold text-gray-800">#{app.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Submitted</p>
                    <p className="text-sm text-gray-700">
                      {new Date(app.submitted_at).toLocaleDateString('en-GB', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Status</p>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${statusCls}`}>
                      {app.status}
                    </span>
                  </div>
                  {pred && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">ML Assessment</p>
                      <RiskBadge risk_label={pred.risk_label} />
                    </div>
                  )}
                </div>

                {pred && (
                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Predicted Outcome</p>
                      <p className="text-sm font-semibold text-gray-800">{pred.predicted_class}</p>
                    </div>
                    <div>
                      <RiskBar score={pred.risk_score} />
                    </div>
                  </div>
                )}

                {dec && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Admin Decision</p>
                    <p className="text-sm font-semibold capitalize text-gray-800">{dec.action}</p>
                    <p className="text-sm text-gray-600">Final Outcome: {dec.final_outcome}</p>
                    {dec.notes && (
                      <p className="text-sm text-gray-500 mt-1 italic">"{dec.notes}"</p>
                    )}
                  </div>
                )}

                {app.notifications && app.notifications.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-2">Notifications</p>
                    <ul className="space-y-1">
                      {app.notifications.map((n) => (
                        <li key={n.id} className="text-sm text-gray-600 bg-blue-50 rounded-lg px-3 py-2">
                          {n.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {isPending && (
                  <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                    <button
                      onClick={() => navigate('/apply', { state: { editing: true } })}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                    >
                      Edit Application
                    </button>
                    <button
                      onClick={() => handleDelete(app.id)}
                      disabled={deleting}
                      className="px-4 py-2 border border-red-300 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      {deleting ? 'Deleting…' : 'Delete Application'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
