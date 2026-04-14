import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

// Maps raw ML feature names → human-readable admin labels
const FEATURE_LABELS = {
  // Semester performance
  'Curricular units 2nd sem (approved)':            'Modules Passed – 2nd Half',
  'Curricular units 2nd sem (grade)':               'Avg Grade – 2nd Half',
  'Curricular units 1st sem (approved)':            'Modules Passed – 1st Half',
  'Curricular units 1st sem (grade)':               'Avg Grade – 1st Half',
  'Curricular units 2nd sem (enrolled)':            'Modules Enrolled – 2nd Half',
  'Curricular units 1st sem (enrolled)':            'Modules Enrolled – 1st Half',
  'Curricular units 2nd sem (evaluations)':         'Assessments Taken – 2nd Half',
  'Curricular units 1st sem (evaluations)':         'Assessments Taken – 1st Half',
  'Curricular units 2nd sem (credited)':            'Credits Transferred – 2nd Half',
  'Curricular units 1st sem (credited)':            'Credits Transferred – 1st Half',
  'Curricular units 2nd sem (without evaluations)': 'Missed Assessments – 2nd Half',
  'Curricular units 1st sem (without evaluations)': 'Missed Assessments – 1st Half',
  // Academic background
  'Admission grade':                  'Admission Grade',
  'Previous qualification (grade)':   'Previous Qualification Grade',
  'Previous qualification':           'Previous Qualification Type',
  'Application mode':                 'Application Route',
  'Application order':                'Course Preference Order',
  'Course':                           'Course Applied For',
  'Daytime/evening attendance\t':     'Attendance (Day/Evening)',
  // Personal
  'Age at enrollment':                'Age at Enrollment',
  'Gender':                           'Gender',
  'Nacionality':                      'Nationality',
  'Marital status':                   'Marital Status',
  'International':                    'International Student',
  // Financial / support
  'Scholarship holder':               'Scholarship Holder',
  'Debtor':                           'Has Outstanding Debt',
  'Tuition fees up to date':          'Tuition Fees Up to Date',
  'Displaced':                        'Displaced Person',
  'Educational special needs':        'Educational Special Needs',
  // Family background
  "Mother's qualification":           "Mother's Qualification",
  "Father's qualification":           "Father's Qualification",
  "Mother's occupation":              "Mother's Occupation",
  "Father's occupation":              "Father's Occupation",
  // Economic context
  'Unemployment rate':                'Unemployment Rate',
  'Inflation rate':                   'Inflation Rate',
  'GDP':                              'GDP Growth Rate',
}

function friendlyLabel(raw) {
  return FEATURE_LABELS[raw] ?? raw
}

const COLORS = [
  '#4f46e5', '#6366f1', '#7c3aed', '#8b5cf6',
  '#a78bfa', '#c4b5fd', '#818cf8', '#6d28d9',
  '#5b21b6', '#4338ca',
]

export default function FeatureImportanceChart({ topFeatures }) {
  if (!topFeatures || topFeatures.length === 0) {
    return <p className="text-gray-500 text-sm">No feature data available.</p>
  }

  // Reverse so highest importance is at top of horizontal bar chart
  const data = [...topFeatures]
    .reverse()
    .map((f) => ({
      feature: friendlyLabel(f.feature),
      importance: parseFloat(f.importance.toFixed(4)),
    }))

  const chartHeight = Math.max(280, data.length * 36)

  return (
    <div className="w-full" style={{ height: chartHeight }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 4, right: 36, left: 12, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 10 }}
            label={{ value: 'Importance Score', position: 'insideBottom', offset: -12, fontSize: 11 }}
          />
          <YAxis
            type="category"
            dataKey="feature"
            width={200}
            tick={{ fontSize: 11 }}
          />
          <Tooltip
            formatter={(value, name) => [value.toFixed(4), 'Importance Score']}
            labelFormatter={(label) => label}
          />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
