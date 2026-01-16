import React, { useState } from 'react';
import '../LoginScreen.css'; // Import the CSS file
import '../App.css'; // Import App.css for ios-button

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onSignupClick: () => void;
  onBack: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onSignupClick, onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // console.log('Login attempt with:', { username, password });
    // Simulate login
    onLoginSuccess();
  };

  return (
    <div className="login-container">
      <div className="ios-header-nav" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>
          ←
        </button>
      </div>

      <div className="login-logo">
        <span className="logo-icon">오</span> 오늘도 안녕
      </div>

      <div className="login-form">
        <div className="input-group">
          <input
            type="text"
            placeholder="이메일"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
          />
        </div>
        <div className="input-group">
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
          />
        </div>

        <button
          onClick={handleLogin}
          className="login-submit-button"
        >
          로그인
        </button>

        <div className="login-links">
          <button className="link-text" onClick={onSignupClick}>회원가입</button>
          <span className="divider">|</span>
          <button className="link-text">비밀번호 찾기</button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
