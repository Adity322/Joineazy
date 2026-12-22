import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { homePathFor } from './utils/routes.js';
import { ProtectedRoute, PublicOnlyRoute } from './components/auth/ProtectedRoute.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { CoursesDashboard } from './pages/CoursesDashboard.jsx';
import { ProfessorCoursePage } from './pages/ProfessorCoursePage.jsx';
import { StudentCoursePage } from './pages/StudentCoursePage.jsx';
import { OverviewPage } from './pages/OverviewPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute role="professor" />}>
        <Route path="/professor" element={<CoursesDashboard />} />
        <Route path="/professor/matrix" element={<OverviewPage view="matrix" />} />
        <Route path="/professor/activity" element={<OverviewPage view="activity" />} />
        <Route path="/professor/courses/:courseId" element={<ProfessorCoursePage />} />
      </Route>
      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<CoursesDashboard />} />
        <Route path="/student/deadlines" element={<OverviewPage view="deadlines" />} />
        <Route path="/student/activity" element={<OverviewPage view="activity" />} />
        <Route path="/student/courses/:courseId" element={<StudentCoursePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
