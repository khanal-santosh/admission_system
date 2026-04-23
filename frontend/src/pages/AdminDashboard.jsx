import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import RiskBadge from '../components/RiskBadge'

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

function StatCard({ label, value, color }) {
  return (
    <div className={`rounded-2xl shadow-md p-5 ${color}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const pageSize = 15

  const [statusFilter, setStatusFilter] = useState('')
  const [riskFilter, setRiskFilter] = useState('')

  const [statsLoading, setStatsLoading] = useState(true)
  const [tableLoading, setTableLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load dashboard statistics.'))
      .finally(() => setStatsLoading(false))
  }, [])

  const fetchApplications = useCallback(() => {
    setTableLoading(true)
    const params = new URLSearchParams({ page, page_size: pageSize })
    if (statusFilter) params.set('status', statusFilter)
    if (riskFilter) params.set('risk_label', riskFilter)

    api
      .get(`/applications?${params}`)
      .then(({ data }) => {
        setApplications(data.items)
        setTotal(data.total)
      })
      .catch(() => setError('Failed to load applications.'))
      .finally(() => setTableLoading(false))
  }, [page, statusFilter, riskFilter])

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-indigo-700 mb-6">Admin Dashboard</h1>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl shadow-md p-5 bg-gray-100 animate-pulse h-24" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Applications" value={stats.total_applications} color="bg-indigo-50 text-indigo-800" />
          <StatCard label="Pending" value={stats.pending_count} color="bg-yellow-50 text-yellow-800" />
          <StatCard label="Accepted" value={stats.accepted_count} color="bg-green-50 text-green-800" />
          <StatCard label="Override Rate" value={`${stats.override_rate}%`} color="bg-purple-50 text-purple-800" />
        </div>
      ) : null}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={riskFilter}
          onChange={(e) => { setRiskFilter(e.target.value); setPage(1) }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">All Risk Levels</option>
          <option value="High Potential">High Potential</option>
          <option value="Needs Review">Needs Review</option>
          <option value="High Risk">High Risk</option>
        </select>

        <button
          onClick={() => { setStatusFilter(''); setRiskFilter(''); setPage(1) }}
          className="text-sm text-indigo-600 hover:underline px-2"
        >
          Clear filters
        </button>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        {tableLoading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['ID', 'Applicant', 'Submitted', 'Risk', 'Score', 'Prediction', 'Status', 'Action'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-gray-400">No applications found.</td>
                  </tr>
                ) : (
                  applications.map((app) => {
                    const pred = app.prediction
                    const statusCls = STATUS_COLORS[app.status] ?? 'bg-gray-100 text-gray-800'
                    return (
                      <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-700">#{app.id}</td>
                        <td className="px-4 py-3 text-gray-800">{app.applicant_name}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(app.submitted_at).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'short', year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-3">
                          {pred ? <RiskBadge risk_label={pred.risk_label} /> : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {pred ? `${pred.risk_score}/100` : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {pred?.predicted_class ?? 'N/A'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${statusCls}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/admin/applications/${app.id}`}
                            className="text-indigo-600 hover:underline font-medium"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm">
            <span className="text-gray-500">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-1">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
