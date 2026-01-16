import React, { useState, useEffect } from 'react';
import TimelineView from './TimelineView';

interface UserStatus {
    id: number;
    nickname: string;
    phone_number: string;
    last_status: string;
    last_activity: string;
    age?: number;
    region?: number;
}

interface GuardianDashboardProps {
    guardianId: number;
}

const GuardianDashboard: React.FC<GuardianDashboardProps> = ({ guardianId }) => {
    const [users, setUsers] = useState<UserStatus[]>([]);
    const [loading, setLoading] = useState(false);
    const [expandedUserId, setExpandedUserId] = useState<number | null>(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/guardians/${guardianId}/users`);
            if (res.ok) {
                const data = await res.json();
                setUsers(data.users);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [guardianId]);

    const getElapsedTime = (dateString: string) => {
        if (!dateString) return '';
        const diff = new Date().getTime() - new Date(dateString).getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        if (hours > 0) return `${hours}시간 ${minutes}분 전`;
        return `${minutes}분 전`;
    };

    const isInactive = (dateString: string) => {
        if (!dateString) return true;
        const diff = new Date().getTime() - new Date(dateString).getTime();
        return diff > 18 * 60 * 60 * 1000; // 18 hours
    };

    const handleCheckRequest = (userId: number) => {
        alert(`사용자에게 확인 요청을 보냈습니다.`);
    };

    return (
        <div style={{ paddingBottom: '2rem' }}>
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>돌봄 대상</h2>
            </section>

            <section className="ios-section">
                {loading && <p>Loading...</p>}
                {users.length === 0 && !loading && (
                    <div className="ios-card" style={{ padding: '2rem', textAlign: 'center', color: '#8E8E93' }}>
                        등록된 사용자가 없습니다.
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {users.map(user => {
                        const inactive = isInactive(user.last_activity);
                        return (
                            <div key={user.id} className="ios-card" style={{ border: inactive ? '1px solid #FF3B30' : 'none' }}>
                                <div style={{ padding: '1.5rem' }}>
                                    {/* Header */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{user.nickname}</span>
                                            <span style={{ fontSize: '0.9rem', color: '#8E8E93' }}>(가족)</span>
                                        </div>
                                        {inactive && (
                                            <span style={{ color: '#FF3B30', fontSize: '0.9rem', fontWeight: 'bold' }}>⚠️ 18시간 무응답</span>
                                        )}
                                    </div>

                                    {/* Status Info */}
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                                            {user.last_status ? user.last_status : '활동 기록 없음'}
                                        </div>
                                        <div style={{ color: '#8E8E93', fontSize: '0.9rem' }}>
                                            {user.last_activity ? `${new Date(user.last_activity).toLocaleTimeString()} · ${getElapsedTime(user.last_activity)}` : ''}
                                        </div>
                                    </div>

                                    {/* Timeline Visual Bar (Mock for now or simplified) */}
                                    <div style={{ height: '4px', backgroundColor: '#E5E5EA', borderRadius: '2px', marginBottom: '1.5rem', position: 'relative' }}>
                                        <div style={{ position: 'absolute', right: '0', top: '-3px', width: '10px', height: '10px', backgroundColor: inactive ? '#FF3B30' : '#34C759', borderRadius: '50%' }}></div>
                                    </div>

                                    {/* Actions */}
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {inactive && (
                                            <button
                                                className="ios-button"
                                                style={{ backgroundColor: '#FF3B30', flex: 1, padding: '0.8rem' }}
                                                onClick={() => handleCheckRequest(user.id)}
                                            >
                                                확인 요청
                                            </button>
                                        )}
                                        <button
                                            className="ios-button"
                                            style={{ backgroundColor: inactive ? 'white' : '#F2F2F7', color: inactive ? '#FF3B30' : '#007AFF', border: inactive ? '1px solid #FF3B30' : 'none', flex: 1, padding: '0.8rem' }}
                                            onClick={() => setExpandedUserId(expandedUserId === user.id ? null : user.id)}
                                        >
                                            {expandedUserId === user.id ? '접기' : '타임라인 보기'}
                                        </button>
                                    </div>
                                </div>

                                {expandedUserId === user.id && (
                                    <div style={{ borderTop: '0.5px solid #E5E5EA', padding: '1rem', backgroundColor: '#F9F9F9' }}>
                                        <p style={{ textAlign: 'center', color: '#8E8E93', marginBottom: '1rem' }}>오늘의 활동 기록</p>
                                        <TimelineView userId={user.id} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default GuardianDashboard;
