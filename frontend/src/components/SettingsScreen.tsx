import React, { useState } from 'react';

interface SettingsScreenProps {
    onBack: () => void;
    onLogout: () => void;
    userId?: number;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onLogout, userId }) => {
    const [view, setView] = useState<'MENU' | 'INFO'>('MENU');
    const [userInfo, setUserInfo] = useState<any>(null);
    const [loading, setLoading] = useState(false);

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
                onLogout();
            } else {
                alert('탈퇴 처리에 실패했습니다.');
            }
        } catch (err) {
            console.error(err);
            alert('오류가 발생했습니다.');
        }
    };

    // Back Button Component
    const BackButton = ({ onClick }: { onClick: () => void }) => (
        <button
            onClick={onClick}
            style={{
                position: 'absolute', top: '1rem', left: '1rem', background: 'none', border: 'none',
                fontSize: '1.5rem', cursor: 'pointer', padding: '0.5rem', zIndex: 2000, color: 'black'
            }}
        >
            ←
        </button>
    );

    if (view === 'INFO') {
        return (
            <div className="ios-container">
                <BackButton onClick={() => setView('MENU')} />
                <h2 className="ios-section-title text-center" style={{ marginTop: '2rem' }}>회원 정보</h2>

                <div className="ios-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                    {loading ? <p>불러오는 중...</p> : userInfo && (
                        <div style={{ fontSize: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E5E5EA', paddingBottom: '0.5rem' }}>
                                <span className="text-secondary">이름</span>
                                <span style={{ fontWeight: 600 }}>{userInfo.nickname}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E5E5EA', paddingBottom: '0.5rem' }}>
                                <span className="text-secondary">전화번호</span>
                                <span style={{ fontWeight: 600 }}>{userInfo.phone_number}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E5E5EA', paddingBottom: '0.5rem' }}>
                                <span className="text-secondary">나이</span>
                                <span style={{ fontWeight: 600 }}>{userInfo.age}세</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem' }}>
                                <span className="text-secondary">지역</span>
                                <span style={{ fontWeight: 600 }}>{userInfo.region}</span>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ marginTop: 'auto', marginBottom: '2rem', textAlign: 'center' }}>
                    <button
                        onClick={handleWithdraw}
                        style={{ border: 'none', background: 'none', color: '#8E8E93', textDecoration: 'underline', fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                        회원 탈퇴하기
                    </button>
                </div>
            </div>
        );
    }

    // Default View: MENU
    return (
        <div className="ios-container">
            <div style={{ position: 'relative', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BackButton onClick={onBack} />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>설정</h2>
            </div>

            <div className="ios-card" style={{ marginTop: '1rem', padding: 0, overflow: 'hidden' }}>
                <button
                    onClick={fetchUserInfo}
                    style={{
                        width: '100%', padding: '1rem', textAlign: 'left', background: 'white', border: 'none',
                        borderBottom: '1px solid #E5E5EA', fontSize: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        cursor: 'pointer'
                    }}
                >
                    <span>회원 정보</span>
                    <span style={{ color: '#C7C7CC' }}>›</span>
                </button>
                <button
                    onClick={onLogout}
                    style={{
                        width: '100%', padding: '1rem', textAlign: 'left', background: 'white', border: 'none',
                        fontSize: '1rem', color: '#FF3B30', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        cursor: 'pointer'
                    }}
                >
                    <span>로그아웃</span>
                </button>
            </div>
        </div>
    );
};

export default SettingsScreen;
