import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import RiskBadge from '../components/RiskBadge'
import FeatureImportanceChart from '../components/FeatureImportanceChart'
import {
  NATIONALITY_LABEL_FROM_CODE,
  COURSE_LABEL_FROM_CODE,
  PREVIOUS_QUALIFICATION_OPTIONS,
  APPLICATION_MODE_OPTIONS,
  APPLICATION_ORDER_OPTIONS,
  QUALIFICATION_OPTIONS,
  OCCUPATION_OPTIONS,
} from '../data/formOptions'

// Build code → label lookup from an options array { value, label }
function buildLookup(options) {
  const map = {}
  for (const o of options) map[String(o.value)] = o.label
  return map
}

const PREV_QUAL_LABEL   = buildLookup(PREVIOUS_QUALIFICATION_OPTIONS)
const APP_MODE_LABEL    = buildLookup(APPLICATION_MODE_OPTIONS)
const APP_ORDER_LABEL   = buildLookup(APPLICATION_ORDER_OPTIONS)
const QUAL_LABEL        = buildLookup(QUALIFICATION_OPTIONS)
const OCC_LABEL         = buildLookup(OCCUPATION_OPTIONS)

const MARITAL_LABEL = {
  1: 'Single', 2: 'Married', 3: 'Widower',
  4: 'Divorced', 5: 'Facto Union', 6: 'Legally Separated',
}

function label(lookup, code) {
  return lookup[String(code)] ?? `Code ${code}`
}

// ─── Small UI helpers ────────────────────────────────────────────────────────

function SectionHeader({ title }) {
  return (
    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-6 mb-3 border-b pb-1">
      {title}
    </h3>
  )
}

function DataRow({ label: lbl, value }) {
  return (
    <div className="flex justify-between py-1.5 text-sm border-b border-gray-50 last:border-0">
      <span className="text-gray-500">{lbl}</span>
      <span className="font-medium text-gray-800 text-right max-w-[55%]">{value ?? 'N/A'}</span>
    </div>
  )
}

function ProbabilityBar({ label: lbl, value, color }) {
  const pct = Math.round(value * 100)
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>{lbl}</span>
        <span>{pct}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div className={`${color} h-3 rounded-full`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ApplicationDetail() {
  const { id } = useParams()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [decision, setDecision] = useState({ action: 'accepted', final_outcome: 'Graduate', notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const [decError, setDecError] = useState('')
  const [decSuccess, setDecSuccess] = useState('')

  useEffect(() => {
    api
      .get(`/applications/${id}`)
      .then(({ data }) => setApp(data))
      .catch(() => setError('Failed to load application.'))
      .finally(() => setLoading(false))
  }, [id])

  async function handleDecision(e) {
    e.preventDefault()
    setDecError('')
    setDecSuccess('')
    setSubmitting(true)
    try {
      const { data } = await api.post(`/applications/${id}/decide`, decision)
      setApp(data)
      setDecSuccess('Decision recorded successfully.')
    } catch (err) {
      setDecError(err.response?.data?.detail ?? 'Failed to submit decision.')
    } finally {
      setSubmitting(false)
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
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      </div>
    )
  }

  const pred = app?.prediction
  const dec  = app?.decision

  // Resolve human-readable nationality & course from stored raw labels (most accurate),
  // falling back to code-lookup for older records
  const raw              = app.semesters_raw
  const nationalityLabel = raw?.nationality ?? NATIONALITY_LABEL_FROM_CODE[app.nationality] ?? `Code ${app.nationality}`
  const courseLabel      = raw?.course      ?? COURSE_LABEL_FROM_CODE[app.course]            ?? `Code ${app.course}`

  // Individual semesters from raw data (preferred) or fall back to the two ML-aggregated halves
  const semesterRows = (() => {
    const stored = Array.isArray(raw) ? raw : (raw?.semesters ?? null)
    if (stored && stored.length > 0) return stored
    // Fallback: reconstruct from ML columns (grades stored as 0–100 now)
    return [
      {
        enrolled: app.curricular_units_1st_sem_enrolled,
        approved: app.curricular_units_1st_sem_approved,
        grade: app.curricular_units_1st_sem_grade,
      },
      {
        enrolled: app.curricular_units_2nd_sem_enrolled,
        approved: app.curricular_units_2nd_sem_approved,
        grade: app.curricular_units_2nd_sem_grade,
      },
    ]
  })()

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div>
          <p className="text-xs text-gray-500">Application</p>
          <h1 className="text-2xl font-bold text-indigo-700">#{app.id}</h1>
        </div>
        {pred && (
          <>
            <RiskBadge risk_label={pred.risk_label} />
            <div className="ml-auto text-right">
              <p className="text-xs text-gray-500">Risk Score</p>
              <p className="text-3xl font-bold text-gray-800">
                {pred.risk_score}<span className="text-base text-gray-400">/100</span>
              </p>
            </div>
          </>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Applicant Details */}
        <div className="bg-white rounded-2xl shadow-md p-6">

          <SectionHeader title="Personal Information" />
          <DataRow label="Age at Enrollment"   value={`${app.age_at_enrollment} years`} />
          <DataRow label="Gender"              value={app.gender === 1 ? 'Male' : 'Female'} />
          <DataRow label="Nationality"         value={nationalityLabel} />
          <DataRow label="Marital Status"      value={MARITAL_LABEL[app.marital_status] ?? `Code ${app.marital_status}`} />
          <DataRow label="International Student" value={app.international ? 'Yes' : 'No'} />

          <SectionHeader title="Academic Background" />
          <DataRow label="Previous Qualification" value={label(PREV_QUAL_LABEL, app.previous_qualification)} />
          <DataRow label="Previous Qual. Grade"   value={`${app.previous_qualification_grade}%`} />
          <DataRow label="Admission Grade"         value={`${app.admission_grade}%`} />
          <DataRow label="Course Applied For"      value={courseLabel} />
          <DataRow label="Course Preference"       value={label(APP_ORDER_LABEL, app.application_order)} />
          <DataRow label="Application Route"       value={label(APP_MODE_LABEL, app.application_mode)} />
          <DataRow label="Attendance"              value={app.daytime_evening_attendance ? 'Daytime' : 'Evening'} />

          <SectionHeader title="Family & Financial" />
          <DataRow label="Mother's Qualification" value={label(QUAL_LABEL, app.mothers_qualification)} />
          <DataRow label="Father's Qualification" value={label(QUAL_LABEL, app.fathers_qualification)} />
          <DataRow label="Mother's Occupation"    value={label(OCC_LABEL, app.mothers_occupation)} />
          <DataRow label="Father's Occupation"    value={label(OCC_LABEL, app.fathers_occupation)} />
          <DataRow label="Scholarship Holder"     value={app.scholarship_holder ? 'Yes' : 'No'} />
          <DataRow label="Has Outstanding Debt"   value={app.debtor ? 'Yes' : 'No'} />
          <DataRow label="Tuition Fees Up to Date" value={app.tuition_fees_up_to_date ? 'Yes' : 'No'} />
          <DataRow label="Displaced Person"       value={app.displaced ? 'Yes' : 'No'} />
          <DataRow label="Educational Special Needs" value={app.educational_special_needs ? 'Yes' : 'No'} />

          <SectionHeader title={`Previous Studies (${semesterRows.length} semester${semesterRows.length !== 1 ? 's' : ''})`} />
          {semesterRows.map((s, i) => (
            <div key={i} className="mb-3 bg-gray-50 rounded-lg px-3 py-2">
              <p className="text-xs font-semibold text-gray-500 mb-1">Semester {i + 1}</p>
              <DataRow label="Modules Enrolled" value={s.enrolled} />
              <DataRow label="Modules Passed"   value={s.approved} />
              <DataRow label="Average Grade"    value={`${parseFloat(s.grade ?? 0).toFixed(1)}%`} />
            </div>
          ))}
        </div>

        {/* Right: ML Prediction & Decision */}
        <div className="space-y-6">
          {pred && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-base font-semibold text-gray-800 mb-4">ML Prediction</h2>
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-1">Predicted Outcome</p>
                <p className="text-lg font-bold text-gray-900">{pred.predicted_class}</p>
              </div>

              <p className="text-sm text-gray-500 mb-2">Probability Breakdown</p>
              <ProbabilityBar label="Graduate" value={pred.probability_graduate} color="bg-green-500" />
              <ProbabilityBar label="Enrolled" value={pred.probability_enrolled} color="bg-yellow-400" />
              <ProbabilityBar label="Dropout"  value={pred.probability_dropout}  color="bg-red-500" />

              <div className="mt-4">
                <p className="text-sm text-gray-500 mb-2">Top 10 Contributing Features</p>
                <FeatureImportanceChart topFeatures={pred.top_features} />
              </div>
            </div>
          )}

          {/* Decision Panel */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              {dec ? 'Recorded Decision' : 'Make a Decision'}
            </h2>

            {dec ? (
              <div className="space-y-1 text-sm">
                <DataRow label="Action"       value={dec.action} />
                <DataRow label="Final Outcome" value={dec.final_outcome} />
                {dec.notes && <DataRow label="Notes" value={dec.notes} />}
                <DataRow label="Decided At"   value={new Date(dec.decided_at).toLocaleString('en-GB')} />
              </div>
            ) : (
              <form onSubmit={handleDecision} className="space-y-4">
                {decError && (
                  <div className="bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-3 py-2">
                    {decError}
                  </div>
                )}
                {decSuccess && (
                  <div className="bg-green-50 border border-green-300 text-green-700 text-sm rounded-lg px-3 py-2">
                    {decSuccess}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                  <div className="flex gap-3">
                    {['accepted', 'overridden'].map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => setDecision((d) => ({ ...d, action: act }))}
                        className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-colors capitalize
                          ${decision.action === act
                            ? act === 'accepted'
                              ? 'bg-green-600 text-white border-green-600'
                              : 'bg-orange-500 text-white border-orange-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                      >
                        {act === 'accepted' ? 'Accept (Follow ML)' : 'Override ML Decision'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Final Outcome</label>
                  <select
                    value={decision.final_outcome}
                    onChange={(e) => setDecision((d) => ({ ...d, final_outcome: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    <option value="Graduate">Graduate</option>
                    <option value="Enrolled">Enrolled</option>
                    <option value="Dropout">Dropout</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={decision.notes}
                    onChange={(e) => setDecision((d) => ({ ...d, notes: e.target.value }))}
                    rows={3}
                    maxLength={1000}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    placeholder="Add any notes for this decision…"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Submitting…' : 'Submit Decision'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
