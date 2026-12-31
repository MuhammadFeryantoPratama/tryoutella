import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import Navbar from './components/Navbar';
import AppDialog from './components/AppDialog';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import RangkumanPage from './pages/RangkumanPage';
import ExamPage from './pages/ExamPage';
import KalkulatorPage from './pages/KalkulatorPage';
import GrafikPage from './pages/GrafikPage';
import PembahasanPage from './pages/PembahasanPage';
import AdminPage from './pages/AdminPage';

function Protected({ children, adminOnly = false }) {
  const { user, token } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-[#FAF4F6]">
      <AppDialog />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/exam/:id"
          element={
            <Protected>
              <ExamPage />
            </Protected>
          }
        />
        <Route
          path="*"
          element={
            <Protected>
              <>
                <Navbar />
                <Routes>
                  <Route
                    path="/"
                    element={user?.role === 'admin' ? <Navigate to="/admin" replace /> : <DashboardPage />}
                  />
                  <Route path="/rangkuman" element={<RangkumanPage />} />
                  <Route path="/kalkulator" element={<KalkulatorPage />} />
                  <Route path="/grafik" element={<GrafikPage />} />
                  <Route path="/pembahasan/:id" element={<PembahasanPage />} />
                  <Route
                    path="/admin"
                    element={
                      <Protected adminOnly>
                        <AdminPage />
                      </Protected>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </>
            </Protected>
          }
        />
      </Routes>
    </div>
  );
}
