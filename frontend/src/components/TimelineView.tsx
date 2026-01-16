import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

interface TimelineItem {
    id: number;
    user_id: number;
    status_type: string;
    status_content: string;
    created_at: string;
}

const socket = io('http://localhost:3000'); // Connect to your backend Socket.IO server

interface TimelineViewProps {
    userId?: number;
}

const TimelineView: React.FC<TimelineViewProps> = ({ userId: propUserId }) => {
    const [timeline, setTimeline] = useState<TimelineItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Use prop userId or default to 1 for dev/testing if not provided
    const userId = propUserId || 1;

    const fetchTimeline = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`/api/timeline/${userId}`);
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to fetch timeline');
            }
            const data = await response.json();
            setTimeline(data.timeline);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTimeline();

        // Listen for status updates
        socket.on('statusUpdate', (newStatus: TimelineItem) => {
            console.log('Received status update via socket:', newStatus);
            // Only update if the status is for the current user
            if (newStatus.user_id === userId) {
                // If it's an update (same id), replace. If new, prepend.
                // Simplified: just prepend for now as typical stream, or refactor state.
                // Current backend emits 'is_update' flag.
                // But TimelineItem type doesn't have it in frontend interface yet.
                // Let's just prepend for simplicity or refetch. 
                // Refetching is safer for consistency.
                fetchTimeline();
            }
        });

        return () => {
            socket.off('statusUpdate'); // Clean up socket listener
        };
    }, [userId]); // Re-run effect if userId changes

    return (
        <section className="ios-section">
            <h2 className="ios-section-title">Timeline</h2>
            <div className="ios-card">
                {loading && <p style={{ padding: '1rem', color: '#8E8E93' }}>Loading...</p>}
                {error && <p style={{ color: '#FF3B30', padding: '1rem' }}>{error}</p>}

                {!loading && timeline.length === 0 && (
                    <p style={{ padding: '1rem', color: '#8E8E93', textAlign: 'center' }}>No status updates yet.</p>
                )}

                {timeline.length > 0 && (
                    <div className="ios-list">
                        {timeline.map(item => (
                            <div key={item.id} className="ios-list-item">
                                <span style={{ fontWeight: 500 }}>{item.status_type}</span>
                                <span className="ios-time">
                                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default TimelineView;
