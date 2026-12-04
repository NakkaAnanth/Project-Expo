import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ProjectsShowcasePage from './pages/public/ProjectsShowcasePage';
import ProjectDetailPage from './pages/public/ProjectDetailPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentProjectsPage from './pages/student/StudentProjectsPage';
import StudentCreateProjectPage from './pages/student/StudentCreateProjectPage';
import StudentProjectDetailPage from './pages/student/StudentProjectDetailPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

import MentorDashboardPage from './pages/mentor/MentorDashboardPage';
import MentorAssignedProjectsPage from './pages/mentor/MentorAssignedProjectsPage';
import MentorReviewsPage from './pages/mentor/MentorReviewsPage';
import MentorEvaluationsPage from './pages/mentor/MentorEvaluationsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminProjectsPage from './pages/admin/AdminProjectsPage';
import AdminMentorsPage from './pages/admin/AdminMentorsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminSchedulesPage from './pages/admin/AdminSchedulesPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/projects" element={<ProjectsShowcasePage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Protected Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/projects"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/projects/create"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentCreateProjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/projects/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProjectDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Mentor Protected Routes */}
          <Route
            path="/mentor/dashboard"
            element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <MentorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/assigned-projects"
            element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <MentorAssignedProjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/reviews"
            element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <MentorReviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/evaluations"
            element={
              <ProtectedRoute allowedRoles={['mentor']}>
                <MentorEvaluationsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/projects"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminProjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/mentors"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminMentorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/schedules"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSchedulesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
