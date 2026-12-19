import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { JobList } from './pages/JobList'
import { JobDetail } from './pages/JobDetail'
import { Profile } from './pages/Profile'
import { CandidateApplications } from './pages/CandidateApplications'
import { RecruiterDashboard } from './pages/RecruiterDashboard'
import { AdminPanel } from './pages/AdminPanel'
import { useAuth } from './context/AuthContext'

function App() {
  const { authenticated, hasRole } = useAuth()
  const isRecruiter = authenticated && hasRole('recruiter')
  const isAdmin = authenticated && hasRole('admin')

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              isRecruiter ? (
                <Navigate to="/recruiter" replace />
              ) : isAdmin ? (
                <Navigate to="/admin" replace />
              ) : (
                <JobList />
              )
            }
          />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-applications"
            element={
              <ProtectedRoute requiredRole="candidate">
                {isRecruiter ? (
                  <Navigate to="/recruiter" replace />
                ) : (
                  <CandidateApplications />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter"
            element={
              <ProtectedRoute requiredRole="recruiter">
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminPanel />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App
