import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-indigo-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-wide">
          UWS Admissions
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin/dashboard" className="hover:text-indigo-200 transition-colors">
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/apply" className="hover:text-indigo-200 transition-colors">
                    Apply
                  </Link>
                  <Link to="/status" className="hover:text-indigo-200 transition-colors">
                    My Applications
                  </Link>
                </>
              )}
              <span className="text-indigo-300">|</span>
              <span className="text-indigo-200">{user.name}</span>
              <button
                onClick={handleLogout}
                className="bg-white text-indigo-700 px-3 py-1 rounded hover:bg-indigo-100 transition-colors font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-200 transition-colors">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-white text-indigo-700 px-3 py-1 rounded hover:bg-indigo-100 transition-colors font-medium"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
