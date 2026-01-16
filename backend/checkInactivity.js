const db = require('./database');

const checkInactivity = () => {
    console.log('Running inactivity check...');
    const now = Date.now();
    const thresholds = {
        WARNING: 18 * 60 * 60 * 1000, // 18 hours
        CRITICAL: 24 * 60 * 60 * 1000, // 24 hours
        EMERGENCY: 48 * 60 * 60 * 1000 // 48 hours
    };

    // Get all users
    db.all(`SELECT id, nickname FROM users`, [], (err, users) => {
        if (err) {
            console.error("Error fetching users for inactivity check:", err.message);
            return;
        }

        users.forEach(user => {
            // For each user, get their latest status update
            db.get(
                `SELECT created_at FROM status_updates WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
                [user.id],
                (err, latestStatus) => {
                    if (err) {
                        console.error(`Error fetching latest status for user ${user.id}:`, err.message);
                        return;
                    }

                    let lastActivityTime = null;
                    if (latestStatus) {
                        // If status is 'Travel', skip inactivity check
                        if (latestStatus.status_type === '여행') {
                            return;
                        }
                        lastActivityTime = new Date(latestStatus.created_at).getTime();
                    } else {
                        // Check user creation time if no status
                        db.get(`SELECT created_at FROM users WHERE id = ?`, [user.id], (err, userCreation) => {
                            if (!err && userCreation) {
                                lastActivityTime = new Date(userCreation.created_at).getTime();
                                processInactivity(user, lastActivityTime, now, thresholds);
                            }
                        });
                        return;
                    }

                    if (lastActivityTime) {
                        processInactivity(user, lastActivityTime, now, thresholds);
                    }
                }
            );
        });
    });
};

function processInactivity(user, lastActivityTime, now, thresholds) {
    const diff = now - lastActivityTime;

    if (diff > thresholds.EMERGENCY) {
        console.error(`[🚨 EMERGENCY] User '${user.nickname}' (ID: ${user.id}) inactive for >48h! Alerting Emergency Services!`);
        // Trigger Emergency API / SMS
    } else if (diff > thresholds.CRITICAL) {
        console.error(`[⚠️ CRITICAL] User '${user.nickname}' (ID: ${user.id}) inactive for >24h! Alerting Guardian!`);
        // Trigger Guardian Notification
    } else if (diff > thresholds.WARNING) {
        console.warn(`[⚠️ WARNING] User '${user.nickname}' (ID: ${user.id}) inactive for >18h.`);
        // Emit socket event or push for dashboard warning
    }
}

module.exports = checkInactivity;
