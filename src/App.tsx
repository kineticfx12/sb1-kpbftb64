import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import AnimatedBackground from './components/AnimatedBackground';
import HeroSection from './components/HeroSection';
import ServicesSection from './components/ServicesSection';
import BrokerSection from './components/BrokerSection';
import VIPMemberSection from './components/VIPMemberSection';
import MemberArea from './components/MemberArea';
import DashboardV2 from './pages/DashboardV2';
import DisclaimerPopup from './components/DisclaimerPopup';
import { useDisclaimerPopup } from './hooks/useDisclaimerPopup';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const HomePage = () => (
  <>
    <HeroSection />
    <ServicesSection />
    <BrokerSection />
    <VIPMemberSection />
  </>
);

const AppContent = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const { showPopup: showHomeDisclaimer, closePopup: closeHomeDisclaimer } = useDisclaimerPopup('home-disclaimer-seen');
  const { userEmail, logout } = useAuth();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn && window.location.pathname === '/') {
      window.location.href = '/member-area';
    }
    setIsInitialized(true);
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-radial from-slate-900 via-slate-800 to-black flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen relative overflow-x-hidden bg-gradient-radial from-slate-900 via-slate-800 to-black">
        <AnimatedBackground />

        <Routes>
          <Route path="/" element={
            <>
              <Navbar />
              <HomePage />
              <DisclaimerPopup
                isOpen={showHomeDisclaimer}
                onClose={closeHomeDisclaimer}
              />
            </>
          } />
          <Route path="/member-area" element={<MemberArea />} />
          <Route path="/dashboard-v2/*" element={
            <DashboardV2
              userEmail={userEmail || ''}
              onLogout={() => {
                logout();
                window.location.href = '/';
              }}
            />
          } />
        </Routes>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;