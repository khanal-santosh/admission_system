import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'
import {
  NATIONALITY_OPTIONS,
  NATIONALITY_ML_CODE,
  NATIONALITY_LABEL_FROM_CODE,
  PREVIOUS_QUALIFICATION_OPTIONS,
  APPLICATION_MODE_OPTIONS,
  APPLICATION_ORDER_OPTIONS,
  COURSE_OPTIONS,
  COURSE_ML_CODE,
  COURSE_LABEL_FROM_CODE,
  QUALIFICATION_OPTIONS,
  OCCUPATION_OPTIONS,
} from '../data/formOptions'

const STEPS = ['Personal Information', 'Academic Background', 'Family & Financial', 'Current Studies']

const INITIAL = {
  // Step 1
  age_at_enrollment: '',
  gender: '',
  nationality: '',
  marital_status: '',
  international: '',
  // Step 2
  previous_qualification: '',
  previous_qualification_grade: '',
  admission_grade: '',
  application_mode: '',
  application_order: '',
  course: '',
  daytime_evening_attendance: '',
  // Step 3
  mothers_qualification: '',
  fathers_qualification: '',
  mothers_occupation: '',
  fathers_occupation: '',
  scholarship_holder: '',
  debtor: '',
  tuition_fees_up_to_date: '',
  displaced: '',
  educational_special_needs: '',
  // Step 4
  curricular_units_1st_sem_credited: '',
  curricular_units_1st_sem_enrolled: '',
  curricular_units_1st_sem_evaluations: '',
  curricular_units_1st_sem_approved: '',
  curricular_units_1st_sem_grade: '',
  curricular_units_1st_sem_without_evaluations: '',
  curricular_units_2nd_sem_credited: '',
  curricular_units_2nd_sem_enrolled: '',
  curricular_units_2nd_sem_evaluations: '',
  curricular_units_2nd_sem_approved: '',
  curricular_units_2nd_sem_grade: '',
  curricular_units_2nd_sem_without_evaluations: '',
  unemployment_rate: '',
  inflation_rate: '',
  gdp: '',
}

const STEP_FIELDS = {
  1: ['age_at_enrollment', 'gender', 'nationality', 'marital_status', 'international'],
  2: [
    'previous_qualification',
    'previous_qualification_grade',
    'application_mode',
    'application_order',
    'course',
    'daytime_evening_attendance',
  ],
  3: [
    'mothers_qualification',
    'fathers_qualification',
    'mothers_occupation',
    'fathers_occupation',
    'scholarship_holder',
    'debtor',
    'tuition_fees_up_to_date',
    'displaced',
    'educational_special_needs',
  ],
  // Step 4 semester fields are validated separately via the semesters array
  4: [],
}

function Field({ label, name, form, onChange, type = 'number', step, min, max, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {hint && <span className="ml-1 text-gray-400 font-normal text-xs">({hint})</span>}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={onChange}
        step={step}
        min={min}
        max={max}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        required
      />
    </div>
  )
}

function InfoBox({ children }) {
  return (
    <div className="col-span-full bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
      {children}
    </div>
  )
}

function SelectField({ label, name, form, onChange, options, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {hint && <span className="ml-1 text-gray-400 font-normal text-xs">({hint})</span>}
      </label>
      <select
        name={name}
        value={form[name]}
        onChange={onChange}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        required
      >
        <option value="">Select…</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

const EMPTY_SEM = () => ({ enrolled: '', approved: '', grade: '' })
const MAX_SEMESTERS = 12

export default function ApplicantForm() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL)
  const [semesters, setSemesters] = useState([EMPTY_SEM(), EMPTY_SEM()])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [existingApp, setExistingApp] = useState(null)
  const [checkingExisting, setCheckingExisting] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  const editMode = location.state?.editing === true

  function handleSemChange(idx, field, value) {
    setSemesters(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s))
  }

  function addSemester() {
    if (semesters.length < MAX_SEMESTERS) setSemesters(prev => [...prev, EMPTY_SEM()])
  }

  function removeSemester(idx) {
    if (semesters.length > 1) setSemesters(prev => prev.filter((_, i) => i !== idx))
  }

  // On mount: check if user already has an application
  useEffect(() => {
    api.get('/applications/my')
      .then(({ data }) => {
        if (data && data.length > 0) {
          const app = data[0]
          if (!editMode) {
            // User already has an application and didn't click Edit — redirect to status
            navigate('/status', { replace: true })
            return
          }
          setExistingApp(app)
          // Pre-fill form with existing values
          // Extract stored display labels and semesters from semesters_raw
          const raw = app.semesters_raw
          const storedNationality = raw?.nationality ?? null
          const storedCourse     = raw?.course      ?? null
          // raw.semesters is the new format; raw itself being an array is legacy fallback
          const storedSemesters  = Array.isArray(raw)
            ? raw
            : (raw?.semesters ?? null)

          const prefilled = {}
          for (const key of Object.keys(INITIAL)) {
            if (key === 'nationality') {
              // Prefer the stored label; fall back to code-lookup
              prefilled[key] = storedNationality ?? NATIONALITY_LABEL_FROM_CODE[app.nationality] ?? ''
            } else if (key === 'course') {
              prefilled[key] = storedCourse ?? COURSE_LABEL_FROM_CODE[app.course] ?? ''
            } else if (key === 'admission_grade') {
              prefilled[key] = ''  // not shown in form; re-derived from previous_qualification_grade on submit
            } else {
              prefilled[key] = app[key] !== undefined && app[key] !== null ? String(app[key]) : ''
            }
          }
          setForm(prefilled)

          // Restore exact semesters with correct count
          if (storedSemesters && storedSemesters.length > 0) {
            setSemesters(storedSemesters.map(s => ({
              enrolled: String(s.enrolled ?? 0),
              approved: String(s.approved ?? 0),
              grade:    String(s.grade    ?? 0),
            })))
          } else {
            setSemesters([
              {
                enrolled: String(app.curricular_units_1st_sem_enrolled ?? 0),
                approved: String(app.curricular_units_1st_sem_approved ?? 0),
                grade:    String(parseFloat(app.curricular_units_1st_sem_grade ?? 0)),
              },
              {
                enrolled: String(app.curricular_units_2nd_sem_enrolled ?? 0),
                approved: String(app.curricular_units_2nd_sem_approved ?? 0),
                grade:    String(parseFloat(app.curricular_units_2nd_sem_grade ?? 0)),
              },
            ])
          }
        }
      })
      .catch(() => {})
      .finally(() => setCheckingExisting(false))
  }, [])

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function validateStep() {
    if (step === 4) {
      for (let i = 0; i < semesters.length; i++) {
        const s = semesters[i]
        if (s.enrolled === '' || s.approved === '' || s.grade === '') {
          setError(`Please fill in all fields for Semester ${i + 1}.`)
          return false
        }
        if (parseFloat(s.approved) > parseFloat(s.enrolled)) {
          setError(`Semester ${i + 1}: Modules passed cannot exceed modules enrolled.`)
          return false
        }
      }
      setError('')
      return true
    }
    const fields = STEP_FIELDS[step]
    for (const f of fields) {
      if (form[f] === '' || form[f] === null || form[f] === undefined) {
        setError(`Please fill in all fields before proceeding. Missing: "${f.replace(/_/g, ' ')}".`)
        return false
      }
    }
    setError('')
    return true
  }

  function nextStep() {
    if (validateStep()) setStep((s) => s + 1)
  }

  function prevStep() {
    setError('')
    setStep((s) => s - 1)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validateStep()) return
    setLoading(true)
    setError('')

    // Convert all values to numbers
    const payload = {}
    for (const key of Object.keys(form)) {
      if (key === 'nationality') {
        payload[key] = NATIONALITY_ML_CODE[form[key]] ?? parseFloat(form[key])
      } else if (key === 'course') {
        payload[key] = COURSE_ML_CODE[form[key]] ?? parseFloat(form[key])
      } else if (key === 'admission_grade') {
        // admission_grade mirrors previous_qualification_grade (both stored as 0–100%)
        payload[key] = parseFloat(form['previous_qualification_grade'])
      } else {
        payload[key] = parseFloat(form[key])
      }
    }

    // Aggregate multiple semesters → split into two halves → fill ML sem1 / sem2 fields
    const mid = Math.ceil(semesters.length / 2)
    const half1 = semesters.slice(0, mid)
    const half2 = semesters.slice(mid).length > 0 ? semesters.slice(mid) : semesters.slice(0, mid)

    const avg = (arr, key) => arr.reduce((s, x) => s + (parseFloat(x[key]) || 0), 0) / arr.length
    const sum = (arr, key) => arr.reduce((s, x) => s + (parseFloat(x[key]) || 0), 0)

    payload.curricular_units_1st_sem_enrolled   = Math.round(avg(half1, 'enrolled'))
    payload.curricular_units_1st_sem_approved    = Math.round(avg(half1, 'approved'))
    payload.curricular_units_1st_sem_grade       = avg(half1, 'grade')
    payload.curricular_units_1st_sem_credited    = 0
    payload.curricular_units_1st_sem_evaluations = Math.round(sum(half1, 'enrolled'))
    payload.curricular_units_1st_sem_without_evaluations = 0

    payload.curricular_units_2nd_sem_enrolled   = Math.round(avg(half2, 'enrolled'))
    payload.curricular_units_2nd_sem_approved    = Math.round(avg(half2, 'approved'))
    payload.curricular_units_2nd_sem_grade       = avg(half2, 'grade')
    payload.curricular_units_2nd_sem_credited    = 0
    payload.curricular_units_2nd_sem_evaluations = Math.round(sum(half2, 'enrolled'))
    payload.curricular_units_2nd_sem_without_evaluations = 0

    // Economic indicators — dataset baseline values (auto-set, not shown to student)
    payload.unemployment_rate = 10.8
    payload.inflation_rate = 1.4
    payload.gdp = 1.74

    // Save raw form display data so it can be restored exactly when editing
    payload.semesters_raw = {
      nationality: form.nationality,   // exact label the user selected
      course: form.course,             // exact label the user selected
      semesters: semesters.map(s => ({
        enrolled: parseFloat(s.enrolled) || 0,
        approved: parseFloat(s.approved) || 0,
        grade:    parseFloat(s.grade)    || 0,
      })),
    }

    try {
      if (existingApp) {
        await api.put(`/applications/${existingApp.id}`, payload)
      } else {
        await api.post('/applications/submit', payload)
      }
      navigate('/status')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map((d) => d.msg).join('; '))
      } else {
        setError(detail ?? 'Submission failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (checkingExisting) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
      </div>
    )
  }

  const isEdit = !!existingApp
  const isLocked = isEdit && existingApp.status !== 'pending'

  if (isLocked) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-xl px-5 py-4 text-sm">
          <p className="font-semibold mb-1">Application cannot be edited</p>
          <p>Your application status is <strong className="capitalize">{existingApp.status}</strong>. Only pending applications can be edited.</p>
          <button onClick={() => navigate('/status')} className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
            View My Application
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-indigo-700 mb-2">
        {isEdit ? 'Edit Your Application' : 'Student Application Form'}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {isEdit
          ? 'Update your details below. Your application will be re-assessed after saving.'
          : 'Complete all four steps to submit your application.'}
      </p>

      {/* Progress bar */}
      <div className="flex items-center gap-1 mb-8">
        {STEPS.map((label, idx) => {
          const num = idx + 1
          const active = step === num
          const done = step > num
          return (
            <React.Fragment key={num}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                    ${done ? 'bg-indigo-600 text-white' : active ? 'bg-indigo-200 text-indigo-800 ring-2 ring-indigo-500' : 'bg-gray-200 text-gray-500'}`}
                >
                  {done ? '✓' : num}
                </div>
                <span className={`text-xs mt-1 hidden sm:block ${active ? 'text-indigo-700 font-semibold' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-1 rounded ${step > num ? 'bg-indigo-500' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          )
        })}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Step {step}: {STEPS[step - 1]}</h2>

        <form onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); nextStep() }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* STEP 1 */}
            {step === 1 && (
              <>
                <Field label="Age at Enrollment" name="age_at_enrollment" form={form} onChange={handleChange} min={15} max={70} hint="15–70" />
                <SelectField
                  label="Gender" name="gender" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Male' }, { value: 0, label: 'Female' }]}
                />
                <SelectField label="Nationality" name="nationality" form={form} onChange={handleChange} options={NATIONALITY_OPTIONS} />
                <SelectField
                  label="Marital Status" name="marital_status" form={form} onChange={handleChange}
                  options={[
                    { value: 1, label: 'Single' },
                    { value: 2, label: 'Married' },
                    { value: 3, label: 'Widower' },
                    { value: 4, label: 'Divorced' },
                    { value: 5, label: 'Facto union' },
                    { value: 6, label: 'Legally separated' },
                  ]}
                />
                <SelectField
                  label="International Student" name="international" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes' }, { value: 0, label: 'No' }]}
                />
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                <SelectField label="Previous Qualification" name="previous_qualification" form={form} onChange={handleChange} options={PREVIOUS_QUALIFICATION_OPTIONS} />
                <Field
                  label="Previous Qualification Grade (%)"
                  name="previous_qualification_grade"
                  form={form} onChange={handleChange}
                  step="0.1" min={0} max={100}
                  hint="Your overall % grade from the qualification above (0–100)"
                />
                <InfoBox>
                  <p className="font-semibold mb-1">How to find your Previous Qualification Grade:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-xs">
                    <li><strong>A-Levels:</strong> Convert letter grades to %: A*=95, A=85, B=75, C=65, D=55, E=45. Use your average.</li>
                    <li><strong>Scottish Highers / Advanced Highers:</strong> Use your average percentage from SQA results.</li>
                    <li><strong>Bachelor's / HND / HNC:</strong> Enter your final overall percentage or GPA × 20.</li>
                    <li><strong>International (e.g. Indian %, Nepalese %):</strong> Enter your final % directly.</li>
                    <li><strong>Not sure?</strong> Check your official transcript — use the overall or final year %.</li>
                  </ul>
                </InfoBox>
                <div className="col-span-full border-t border-gray-100 pt-2">
                  <p className="text-sm font-semibold text-gray-600">Course Selection</p>
                </div>
                <SelectField label="Which course are you applying for?" name="course" form={form} onChange={handleChange} options={COURSE_OPTIONS} />
                <SelectField
                  label="Is this your first choice course?"
                  name="application_order"
                  form={form} onChange={handleChange}
                  options={APPLICATION_ORDER_OPTIONS}
                  hint="Select your preference ranking for this course"
                />
                <div className="col-span-full border-t border-gray-100 pt-2">
                  <p className="text-sm font-semibold text-gray-600">Application Route</p>
                  <p className="text-xs text-gray-400 mt-0.5">How you are applying — not the course. E.g. first round, transfer, international student, mature student.</p>
                </div>
                <SelectField
                  label="Application Route / Entry Type"
                  name="application_mode"
                  form={form} onChange={handleChange}
                  options={APPLICATION_MODE_OPTIONS}
                />
                <SelectField
                  label="Attendance" name="daytime_evening_attendance" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Daytime' }, { value: 0, label: 'Evening' }]}
                />
              </>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <>
                <SelectField label="Mother's Qualification" name="mothers_qualification" form={form} onChange={handleChange} options={QUALIFICATION_OPTIONS} />
                <SelectField label="Father's Qualification" name="fathers_qualification" form={form} onChange={handleChange} options={QUALIFICATION_OPTIONS} />
                <SelectField label="Mother's Occupation" name="mothers_occupation" form={form} onChange={handleChange} options={OCCUPATION_OPTIONS} />
                <SelectField label="Father's Occupation" name="fathers_occupation" form={form} onChange={handleChange} options={OCCUPATION_OPTIONS} />
                <SelectField
                  label="Do you hold a scholarship?"
                  name="scholarship_holder" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes – I have a scholarship' }, { value: 0, label: 'No – I do not have a scholarship' }]}
                  hint="Any government, university, or external scholarship"
                />
                <SelectField
                  label="Do you have any outstanding debt to the university?"
                  name="debtor" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes – I have outstanding debt' }, { value: 0, label: 'No – I have no outstanding debt' }]}
                  hint="Unpaid fees or loans owed to your current/previous institution"
                />
                <SelectField
                  label="Are your tuition fees paid up to date?"
                  name="tuition_fees_up_to_date" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes – all fees are paid' }, { value: 0, label: 'No – I have unpaid fees' }]}
                  hint="Whether your current tuition fees have no outstanding balance"
                />
                <SelectField
                  label="Are you a displaced person?"
                  name="displaced" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes – I am a displaced person' }, { value: 0, label: 'No – I am not displaced' }]}
                  hint="Someone forced to relocate due to conflict, disaster, or other circumstances (e.g. refugee, asylum seeker)"
                />
                <SelectField
                  label="Do you have any educational special needs or disabilities?"
                  name="educational_special_needs" form={form} onChange={handleChange}
                  options={[{ value: 1, label: 'Yes – I have special educational needs' }, { value: 0, label: 'No – I do not have special educational needs' }]}
                  hint="e.g. dyslexia, ADHD, visual/hearing impairment, physical disability"
                />
              </>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <>
                <InfoBox>
                  <p className="font-semibold mb-1">About this section</p>
                  <p className="text-xs">Enter results from your <strong>most recent institution</strong>. Add as many semesters as you completed (up to {MAX_SEMESTERS}). If you are applying straight from school, enter <strong>0</strong> in all fields.</p>
                </InfoBox>

                {semesters.map((sem, idx) => (
                  <div key={idx} className="col-span-full border border-gray-200 rounded-xl p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-gray-700">Semester {idx + 1}</p>
                      {semesters.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSemester(idx)}
                          className="text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Modules Enrolled
                          <span className="ml-1 text-gray-400 font-normal text-xs">(how many subjects registered)</span>
                        </label>
                        <input
                          type="number" min={0}
                          value={sem.enrolled}
                          onChange={e => handleSemChange(idx, 'enrolled', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Modules Passed
                          <span className="ml-1 text-gray-400 font-normal text-xs">(how many subjects you passed)</span>
                        </label>
                        <input
                          type="number" min={0}
                          value={sem.approved}
                          onChange={e => handleSemChange(idx, 'approved', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Average Grade
                          <span className="ml-1 text-gray-400 font-normal text-xs">(0–100%)</span>
                        </label>
                        <input
                          type="number" min={0} max={100} step="0.1"
                          value={sem.grade}
                          onChange={e => handleSemChange(idx, 'grade', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {semesters.length < MAX_SEMESTERS && (
                  <div className="col-span-full">
                    <button
                      type="button"
                      onClick={addSemester}
                      className="w-full py-2.5 border-2 border-dashed border-indigo-300 text-indigo-600 rounded-xl text-sm font-medium hover:bg-indigo-50 transition-colors"
                    >
                      + Add Semester {semesters.length + 1}
                    </button>
                    <p className="text-xs text-gray-400 text-center mt-1">{semesters.length} / {MAX_SEMESTERS} semesters added</p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-semibold disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Submitting…
                  </span>
                ) : (
                  isEdit ? 'Save Changes' : 'Submit Application'
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
