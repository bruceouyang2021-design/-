import React from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import ReportPage from './pages/ReportPage';
import CommunityPage from './pages/CommunityPage';
import FriendsPage from './pages/FriendsPage';
import ProfilePage from './pages/ProfilePage';
import SoundsPage from './pages/SoundsPage';
import InsightsPage from './pages/InsightsPage';
import BottomNav from './components/BottomNav';
import MiniPlayer from './components/MiniPlayer';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-bg-cream flex items-center justify-center"><div className="text-primary font-medium">加载中...</div></div>;
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const location = useLocation();
  const hideNavPaths = ['/', '/onboarding', '/sounds', '/insights'];
  const showNav = !hideNavPaths.includes(location.pathname);
  
  const hidePlayerPaths = ['/', '/onboarding'];
  const showPlayer = !hidePlayerPaths.includes(location.pathname);

  return (
    <div className="min-h-screen bg-bg-cream flex justify-center font-sans text-primary">
      <div className="w-full max-w-md bg-bg-cream relative flex flex-col min-h-screen shadow-2xl overflow-hidden sm:rounded-[2.5rem] sm:my-4 sm:border-8 sm:border-gray-900 sm:min-h-[844px] sm:max-h-[844px]">
        {/* Status Bar Simulation */}
        <div className="flex justify-between items-center px-6 pt-3 pb-2 text-xs font-semibold z-50">
          <span>9:41</span>
          <div className="flex gap-1.5">
            <div className="w-4 h-4 rounded-sm border border-current flex items-center justify-center text-[10px]">5G</div>
            <div className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px]">W</div>
            <div className="w-6 h-3 rounded-sm border border-current relative">
              <div className="absolute top-0.5 left-0.5 bottom-0.5 right-1 bg-current"></div>
            </div>
          </div>
        </div>

        <div className={`flex-1 overflow-y-auto no-scrollbar ${showNav ? 'pb-48' : 'pb-28'}`}>
          {children}
        </div>
        
        {showPlayer && <MiniPlayer showNav={showNav} />}
        {showNav && <BottomNav />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <PlayerProvider>
          <Layout>
            <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/report" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
            <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
            <Route path="/friends" element={<ProtectedRoute><FriendsPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/sounds" element={<ProtectedRoute><SoundsPage /></ProtectedRoute>} />
            <Route path="/insights" element={<ProtectedRoute><InsightsPage /></ProtectedRoute>} />
            </Routes>
          </Layout>
        </PlayerProvider>
      </AuthProvider>
    </HashRouter>
  );
}