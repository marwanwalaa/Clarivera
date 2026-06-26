import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
import { useAuthStore } from './store/useAuthStore';

import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Onboard from './pages/Onboard';
import Dashboard from './pages/Dashboard';
import SprintSetup from './pages/SprintSetup';
import SprintMap from './pages/SprintMap';
import SprintSession from './pages/SprintSession';
import SprintReview from './pages/SprintReview';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-100 border-t-[#3B2F6B] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-100 border-t-[#3B2F6B] rounded-full animate-spin" />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/onboard" element={<ProtectedRoute><Onboard /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/sprint/new" element={<ProtectedRoute><SprintSetup /></ProtectedRoute>} />
        <Route path="/sprint/:id/map" element={<ProtectedRoute><SprintMap /></ProtectedRoute>} />
        <Route path="/sprint/:id/session" element={<ProtectedRoute><SprintSession /></ProtectedRoute>} />
        <Route path="/sprint/:id/review" element={<ProtectedRoute><SprintReview /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { setUser, setSession, setLoading } = useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setSession(data.session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
