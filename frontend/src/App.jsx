import React from "react"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, AuthContext } from "./contexts/AuthContext" // Import AuthContext from the context file

// Pages
import HomePage from "./pages/HomePage"
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import DashboardPage from "./pages/DashboardPage"
import ProfilePage from "./pages/ProfilePage"
import SettingsPage from "./pages/SettingsPage"
import SchedulePage from "./pages/SchedulePage"
import NotFoundPage from "./pages/NotFoundPage"
import InterviewerPage from "./pages/InterviewerPage"
// import InterviewPage from "./pages/InterviewPage"
import InterviewHistory from "./pages/InterviewHistory"
import AdminRoute from "./components/AdminRoute"
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminInterviewManagement from "./pages/admin/AdminInterviewManagement"
import AdminInterviewForm from "./pages/admin/AdminInterviewForm"
import AdminUserManagement from "./pages/admin/AdminUserManagement"
import AdminUserForm from "./pages/admin/AdminUserForm"
import Interview from "./pages/Interview"
import SelectField from "./pages/quiz/SelectField"
import SelectDomain from "./pages/quiz/SelectDomain"
import SelectDifficulty from "./pages/quiz/SelectDifficulty"
import Quiz from "./pages/quiz/Quiz"
import QuizResults from "./pages/quiz/Results"
// import AdminLayout from "./pages/admin/quiz/dashboard"
import QuizAdminDashboard from "./pages/admin/quiz/dashboard"

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  // const { isAuthenticated, loading } = React.useContext(AuthContext)

  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
  //       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
  //     </div>
  //   )
  // }

  // if (!isAuthenticated) {
  //   return <Navigate to="/login" />
  // }

  return children
}

// Role-based Route Component
const RoleRoute = ({ roles, children }) => {
  const { user, loading } = React.useContext(AuthContext)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard" />
  }

  return children
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule"
            element={
              <ProtectedRoute>
                <SchedulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <InterviewHistory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          {/* quiz routes */}

          <Route
            path="/select-domain"
            element = {
              <ProtectedRoute>
                <SelectDomain />
              </ProtectedRoute>
            }
          />

          <Route
            path="/fields/:id"
            element = {
              <ProtectedRoute>
                <SelectField />
              </ProtectedRoute>
            }
          />

          <Route
            path="/difficulty/:id"
            element = {
              <ProtectedRoute>
                <SelectDifficulty />
              </ProtectedRoute>
            }
          />

          <Route
            path="/quiz/:id"
            element = {
              <ProtectedRoute>
                <Quiz />
              </ProtectedRoute>
            }
          />

          <Route
            path="/results/:id"
            element = {
              <ProtectedRoute>
                <QuizResults />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interview/:id"
            element={
              <ProtectedRoute>
                <Interview />
              </ProtectedRoute>
            }
          />

          <Route
            path="/interviewer"
            element={
              <ProtectedRoute>
                <RoleRoute roles={["interviewer", "admin"]}>
                  <InterviewerPage />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* admin routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/interviews"
            element={
              <AdminRoute>
                <AdminInterviewManagement />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/interviews/new"
            element={
              <AdminRoute>
                <AdminInterviewForm />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/interviews/:id/edit"
            element={
              <AdminRoute>
                <AdminInterviewForm />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUserManagement />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/new"
            element={
              <AdminRoute>
                <AdminUserForm />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/:id/edit"
            element={
              <AdminRoute>
                <AdminUserForm />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/quiz"
            element={
              <AdminRoute>
                <QuizAdminDashboard />
              </AdminRoute>
            }
          />



          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App