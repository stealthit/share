import React from 'react';
// import '../LoginScreen.css'; // Removing generic styles
import '../App.css'; // Using global iOS styles

interface RoleSelectionProps {
    onRoleSelect: (role: 'USER' | 'GUARDIAN') => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onRoleSelect }) => {
    return (
        <div className="ios-container" style={{ justifyContent: 'center', alignItems: 'center', height: '100%' }}>

            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>오늘도 안녕</div>
                <div className="text-secondary">역할을 선택해주세요</div>
            </div>

            <div style={{ width: '100%', maxWidth: '340px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <button
                    className="ios-action-button"
                    style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '1.5rem', gap: '1rem' }}
                    onClick={() => onRoleSelect('USER')}
                >
                    <span style={{ fontSize: '2rem' }}>🙋‍♂️</span>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'black' }}>혼자 살아요 (사용자)</span>
                    </div>
                </button>

                <button
                    className="ios-action-button"
                    style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '1.5rem', gap: '1rem' }}
                    onClick={() => onRoleSelect('GUARDIAN')}
                >
                    <span style={{ fontSize: '2rem' }}>🛡️</span>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'black' }}>누군가를 걱정해요 (보호자)</span>
                    </div>
                </button>
            </div>

            <div className="mt-auto mb-2 text-secondary" style={{ fontSize: '0.8rem' }}>
                계정이 없으신가요? 역할을 선택하면 가입됩니다.
            </div>
        </div>
    );
};

export default RoleSelection;
