import React from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'
import ApplicantForm from './pages/ApplicantForm'
import ApplicantStatus from './pages/ApplicantStatus'
import AdminDashboard from './pages/AdminDashboard'
import ApplicationDetail from './pages/ApplicationDetail'

// Inner layout - needs to be inside BrowserRouter to call useLocation
function AppLayout() {
  const { pathname } = useLocation()
  const hiddenNavbarRoutes = ['/']

  return (
    <>
      {!hiddenNavbarRoutes.includes(pathname) && <Navbar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/apply"
          element={
            <ProtectedRoute requiredRole="applicant">
              <ApplicantForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/status"
          element={
            <ProtectedRoute requiredRole="applicant">
              <ApplicantStatus />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/applications/:id"
          element={
            <ProtectedRoute requiredRole="admin">
              <ApplicationDetail />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  )
}
