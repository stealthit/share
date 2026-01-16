import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLogout: () => void;
    userId?: number;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onLogout, userId }) => {
    const [view, setView] = useState<'MENU' | 'INFO'>('MENU');
    const [userInfo, setUserInfo] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setView('MENU'); // Reset to menu on open
        }
    }, [isOpen]);

    const fetchUserInfo = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/users/${userId}`);
            if (res.ok) {
                const data = await res.json();
                setUserInfo(data);
                setView('INFO');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        if (!userId) return;
        if (!window.confirm('정말 탈퇴하시겠습니까? 모든 정보가 삭제됩니다.')) return;

        try {
            const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
            if (res.ok) {
                alert('탈퇴되었습니다.');
                onLogout(); // Log out and reset state
            } else {
                alert('탈퇴 처리에 실패했습니다.');
            }
        } catch (err) {
            console.error(err);
            alert('오류가 발생했습니다.');
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 10000,
            display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
            <div className="ios-card" style={{ width: '300px', padding: '1.5rem', backgroundColor: 'white', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '10px', right: '10px', border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                >
                    ✕
                </button>

                {view === 'MENU' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>설정</h2>
                        <button className="ios-button" onClick={fetchUserInfo} style={{ backgroundColor: '#F2F2F7', color: 'black' }}>
                            회원 정보
                        </button>
                        <button className="ios-button" onClick={onLogout} style={{ backgroundColor: '#F2F2F7', color: '#FF3B30' }}>
                            로그아웃
                        </button>
                    </div>
                )}

                {view === 'INFO' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            onClick={() => setView('MENU')}
                            style={{ position: 'absolute', top: '10px', left: '10px', border: 'none', background: 'none', fontSize: '1rem', cursor: 'pointer' }}
                        >
                            ←
                        </button>
                        <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>회원 정보</h2>
                        {loading ? <p>불러오는 중...</p> : userInfo && (
                            <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <p><strong>이름:</strong> {userInfo.nickname}</p>
                                <p><strong>전화번호:</strong> {userInfo.phone_number}</p>
                                <p><strong>나이:</strong> {userInfo.age}세</p>
                                <p><strong>지역:</strong> {userInfo.region}</p>
                            </div>
                        )}
                        <hr style={{ width: '100%', borderColor: '#E5E5EA', opacity: 0.5 }} />
                        <button
                            onClick={handleWithdraw}
                            style={{ border: 'none', background: 'none', color: '#8E8E93', textDecoration: 'underline', fontSize: '0.8rem', cursor: 'pointer', alignSelf: 'center' }}
                        >
                            회원 탈퇴하기
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SettingsModal;
