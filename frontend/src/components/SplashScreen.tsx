import React from 'react';
import '../SplashScreen.css'; // Import the CSS file

const SplashScreen: React.FC = () => {
  return (
    <div className="splash-screen">
      <div className="splash-logo">
        <span className="splash-icon">오</span>
        <span className="splash-text">오늘도 안녕</span>
        <p className="splash-message" style={{ marginTop: '2rem', fontSize: '1rem', color: '#8E8E93', textAlign: 'center', lineHeight: '1.5' }}>
          혼자여도 괜찮아요.<br />
          하지만 누군가는 당신을 기억하고 있어요.
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
