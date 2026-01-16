import React, { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import RoleSelection from './components/RoleSelection';
import Signup from './components/Signup';
import LoginScreen from './components/LoginScreen';
import UserDashboard from './components/UserDashboard';
import GuardianDashboard from './components/GuardianDashboard';
import SettingsScreen from './components/SettingsScreen';
import './App.css';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [role, setRole] = useState<'USER' | 'GUARDIAN' | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<'DASHBOARD' | 'SETTINGS'>('DASHBOARD');

  // For demo purposes, we'll store a userId. In real app, this comes from auth.
  const [userId, setUserId] = useState<number>(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleRoleSelect = (selectedRole: 'USER' | 'GUARDIAN') => {
    setRole(selectedRole);
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    // In a real app we would set the userId from the login response
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setRole(null);
    setCurrentView('DASHBOARD');
  };

  const [authView, setAuthView] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');

  const renderContent = () => {
    if (showSplash) return <SplashScreen />;

    if (!role) return <RoleSelection onRoleSelect={handleRoleSelect} />;

    if (!isLoggedIn) {
      if (authView === 'SIGNUP') {
        return (
          <Signup
            role={role}
            onSignupSuccess={handleLoginSuccess}
            onBack={() => setAuthView('LOGIN')}
          />
        );
      }
      return (
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onSignupClick={() => setAuthView('SIGNUP')}
          onBack={() => setRole(null)}
        />
      );
    }

    if (role === 'USER') {
      return <UserDashboard userId={userId} />;
    }

    if (role === 'GUARDIAN') {
      // Using userId as guardianId for demo purposes since we don't have separate auth yet
      return <GuardianDashboard guardianId={userId} />;
    }
  };

  return (
    <div className="mobile-frame">
      <main>
        {isLoggedIn && currentView === 'DASHBOARD' && (
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 9999 }}>
            <button
              onClick={() => setCurrentView('SETTINGS')}
              style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', opacity: 0.5 }}
            >
              ⚙️
            </button>
          </div>
        )}

        {isLoggedIn && currentView === 'SETTINGS' ? (
          <SettingsScreen
            onBack={() => setCurrentView('DASHBOARD')}
            onLogout={handleLogout}
            userId={userId}
          />
        ) : (
          renderContent()
        )}
      </main>
    </div>
  );
}

export default App;
