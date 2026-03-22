import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SalonProvider } from './contexts/SalonContext';
import { LandingPage } from './pages/LandingPage';
import AdminDashboard from './components/Admin/AdminDashboard';
import Login from './components/Admin/Login';
import { CreateSalon } from './components/Admin/CreateSalon';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, salonId } = useAuth();

  if (loading) return <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">Chargement...</div>;
  if (!user) return <Navigate to="/admin/login" />;
  
  if (!salonId) return <CreateSalon />;

  return <>{children}</>;
};

import { useParams } from 'react-router-dom';

import { Home } from './pages/Home';

const SalonPage = () => {
  const { slug } = useParams<{ slug: string }>();
  
  // If no slug is provided (at root /), we will let SalonProvider handle 
  // fetching the default/first salon.
  return (
    <SalonProvider slug={slug || ""}>
      <LandingPage />
    </SalonProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<SalonPage />} />
          
          {/* Multi-salon routes */}
          <Route path="/s/:slug" element={<SalonPage />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminContent />
            </AdminRoute>
          } />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

const AdminContent = () => {
  const { salonId } = useAuth();
  return <AdminDashboard salonId={salonId!} />;
};
