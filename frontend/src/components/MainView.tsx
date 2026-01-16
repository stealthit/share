import React, { useState } from 'react';

const STATUS_OPTIONS = ['기상', '취침', '식사', '외출', '귀가', '업무', '운동'];

interface MainViewProps {
    onStatusUpdate: () => void;
}

const MainView: React.FC<MainViewProps> = ({ onStatusUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const userId = 1; // Hardcoded user ID for now

    const handleStatusClick = async (status: string) => {
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch('/api/status', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: userId, status_type: status }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to update status');
            }

            const data = await response.json();
            setSuccess(`Status '${data.status_type}' updated successfully!`);
            onStatusUpdate(); // Notify parent component
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="ios-section">
            <h2 className="ios-section-title">Record Activity</h2>
            <div className="ios-grid">
                {STATUS_OPTIONS.map(status => (
                    <button
                        key={status}
                        className="ios-action-button"
                        onClick={() => handleStatusClick(status)}
                        disabled={loading}
                    >
                        {status}
                    </button>
                ))}
            </div>
            {loading && <p style={{ textAlign: 'center', color: '#8E8E93', marginTop: '1rem' }}>Updating...</p>}
            {error && <p style={{ color: '#FF3B30', padding: '1rem', fontSize: '0.9rem' }}>{error}</p>}
            {success && <p style={{ color: '#34C759', padding: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{success}</p>}
        </section>
    );
};

export default MainView;
