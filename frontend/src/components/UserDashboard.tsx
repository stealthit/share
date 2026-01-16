import React, { useState, useEffect } from 'react';
import TimelineView from './TimelineView';

const STATUS_GRID = [
    { label: '기상', icon: '🛏️', id: 'wake_up' },
    { label: '밥', icon: '🍚', id: 'meal' },
    { label: '샤워', icon: '🚿', id: 'shower' },
    { label: '운동', icon: '🏃', id: 'exercise' },
    { label: '일', icon: '💼', id: 'work' },
    { label: '집', icon: '🏠', id: 'home' },
    { label: '취침', icon: '😴', id: 'sleep' },
    { label: '여행', icon: '✈️', id: 'travel', color: '#5856D6' },
    { label: '충전', icon: '🔋', id: 'charging', color: '#34C759' },
    { label: '도움', icon: '🚨', id: 'help', color: '#FF3B30' },
];

interface UserDashboardProps {
    userId: number; // In real app, from auth context
}

const UserDashboard: React.FC<UserDashboardProps> = ({ userId }) => {
    const [loading, setLoading] = useState(false);
    const [lastStatus, setLastStatus] = useState<string | null>(null);

    const handleStatusClick = async (statusLabel: string) => {
        setLoading(true);
        try {
            const response = await fetch('/api/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId, status_type: statusLabel }),
            });
            if (response.ok) {
                setLastStatus(statusLabel);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ paddingBottom: '2rem' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <h1 style={{ fontSize: '1.2rem', color: '#8E8E93', marginBottom: '0.5rem' }}>🌤️ 오늘도, 안녕</h1>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>지금 뭐 하세요?</h2>
            </section>

            {/* Status Grid */}
            <section className="ios-section">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    {STATUS_GRID.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => handleStatusClick(item.label)}
                            className="ios-action-button"
                            style={{
                                padding: '1rem 0.5rem',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '5px',
                                backgroundColor: item.color ? 'rgba(255, 59, 48, 0.1)' : 'white',
                                color: item.color || '#007AFF'
                            }}
                            disabled={loading}
                        >
                            <span style={{ fontSize: '1.8rem' }}>{item.icon}</span>
                            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.label}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* Create Status Button */}
            <section className="ios-section" style={{ marginTop: '-1rem' }}>
                <button
                    className="ios-button"
                    style={{ backgroundColor: '#F2F2F7', color: '#007AFF', border: '1px solid #E5E5EA' }}
                >
                    [+] 내 상태 만들기
                </button>
            </section>

            {/* Mini Map / Timeline */}
            <section className="ios-section" style={{ marginTop: '2rem' }}>
                <h2 className="ios-section-title">오늘의 기록</h2>
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '1rem',
                    minHeight: '100px'
                }}>
                    <TimelineView />
                </div>
            </section>
        </div>
    );
};

export default UserDashboard;
