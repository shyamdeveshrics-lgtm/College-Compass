import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { StudentLayout } from './components/layout/StudentLayout';
import { AuthProvider } from './context/AuthContext';
import { AdminCollegesPage } from './pages/admin/AdminCollegesPage';
import { AdminCounselingPage } from './pages/admin/AdminCounselingPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { LoginPage } from './pages/LoginPage';
import { CollegeDetailPage } from './pages/student/CollegeDetailPage';
import { ExploreCollegesPage } from './pages/student/ExploreCollegesPage';
import { ExploreCoursesPage } from './pages/student/ExploreCoursesPage';
import { StudentCounselingPage } from './pages/student/StudentCounselingPage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentInquiriesPage } from './pages/student/StudentInquiriesPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Student Portal (Light Theme) */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboardPage />} />
            <Route path="colleges" element={<ExploreCollegesPage />} />
            <Route path="colleges/:id" element={<CollegeDetailPage />} />
            <Route path="courses" element={<ExploreCoursesPage />} />
            <Route path="inquiries" element={<StudentInquiriesPage />} />
            <Route path="counseling" element={<StudentCounselingPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          {/* Admin Portal (Dark Navy Theme) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="students" element={<AdminStudentsPage />} />
            <Route path="colleges" element={<AdminCollegesPage />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="counseling" element={<AdminCounselingPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
