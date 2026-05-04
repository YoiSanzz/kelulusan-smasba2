import React, { useState, useEffect } from 'react';
import { useAuth } from './lib/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { Dashboard } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const { user, studentData, role, isLoading } = useAuth();
  const [forceShow, setForceShow] = useState(false);
  const path = window.location.pathname;

  // Safety timeout for loading
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoading) {
        console.warn("Loading taking too long, forcing UI...");
        setForceShow(true);
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (isLoading && !forceShow) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-blue-600 font-bold text-xl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="animate-pulse">MEMUAT APLIKASI...</p>
          <button 
            onClick={() => window.location.reload()}
            className="text-[10px] uppercase tracking-widest text-slate-400 hover:text-blue-600 mt-4"
          >
            Segarkan Halaman
          </button>
        </div>
      </div>
    );
  }

  // Handle Admin path
  if (path === '/admin') {
    if (role === 'admin') return <AdminDashboard />;
    return <AdminLoginPage />;
  }

  if (!user && !studentData) {
    return <AuthPage />;
  }

  return (
    <>
      {role === 'admin' ? <AdminDashboard /> : <Dashboard />}
    </>
  );
}
