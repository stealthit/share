const express = require('express');
const http = require('http'); // Import http module
const { Server } = require('socket.io'); // Import Server from socket.io
const db = require('./database.js');
const checkInactivity = require('./checkInactivity'); // Import inactivity checker
const app = express();
const port = 3000;

// Create an HTTP server from the Express app
const server = http.createServer(app);

// Attach Socket.IO to the HTTP server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Allow requests from your frontend
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});


// Middleware to parse JSON bodies
app.use(express.json());

// Basic welcome route
app.get('/', (req, res) => {
  res.send('Hello from the Today\'s Rhythm backend!');
});

// API: User Signup
app.post('/api/users', (req, res) => {
  const { phone_number, nickname, role, email, password, age, region } = req.body;

  // Basic validation - adjust as needed for flow
  if (!email || !password || !nickname) {
    return res.status(400).json({ error: 'Email, password, and nickname are required.' });
  }

  // Default role to USER if not provided
  const userRole = role || 'USER';

  const sql = `INSERT INTO users (phone_number, nickname, role, email, password, age, region) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.run(sql, [phone_number, nickname, userRole, email, password, age, region], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, email, nickname, role: userRole });
  });
});

// API: Get User Details
app.get('/api/users/:userId', (req, res) => {
  const { userId } = req.params;
  db.get('SELECT id, phone_number, nickname, role, age, region, email FROM users WHERE id = ?', [userId], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json(row);
  });
});

// API: Delete User
app.delete('/api/users/:userId', (req, res) => {
  const { userId } = req.params;
  // In a real app, you might want to delete related data (status_updates, guardianships) too,
  // or set a 'deleted' flag. For this prototype, we'll just delete the user.
  db.serialize(() => {
    db.run('DELETE FROM status_updates WHERE user_id = ?', [userId]);
    db.run('DELETE FROM guardianships WHERE user_id = ? OR guardian_id = ?', [userId, userId]);
    db.run('DELETE FROM users WHERE id = ?', [userId], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'User deleted successfully', deletedId: userId });
    });
  });
});

// API: Add Status Update
app.post('/api/status', (req, res) => {
  const { user_id, status_type, status_content } = req.body;
  if (!user_id || !status_type) {
    return res.status(400).json({ error: 'User ID and status type are required.' });
  }

  // Check last status
  db.get('SELECT id, status_type, created_at FROM status_updates WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [user_id], (err, lastStatus) => {
    if (err) return res.status(500).json({ error: err.message });

    if (lastStatus && lastStatus.status_type === status_type) {
      // Consecutive status - update timestamp
      const newTime = new Date().toISOString();
      db.run('UPDATE status_updates SET created_at = ? WHERE id = ?', [newTime, lastStatus.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        // Emit update event
        io.emit('statusUpdate', { user_id, status_type, status_content, id: lastStatus.id, created_at: newTime, is_update: true });
        res.json({ id: lastStatus.id, user_id, status_type, status_content, created_at: newTime, updated: true });
      });
    } else {
      // New status insert
      const sql = `INSERT INTO status_updates (user_id, status_type, status_content) VALUES (?, ?, ?)`;
      db.run(sql, [user_id, status_type, status_content || ''], function (err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        // Emit a socket event after a successful status update
        io.emit('statusUpdate', { user_id, status_type, status_content, id: this.lastID, created_at: new Date().toISOString() });
        res.status(201).json({ id: this.lastID, user_id, status_type, status_content });
      });
    }
  });
});

// API: Get User's Timeline
app.get('/api/timeline/:userId', (req, res) => {
  const { userId } = req.params;
  const sql = `SELECT * FROM status_updates WHERE user_id = ? ORDER BY created_at DESC`;
  db.all(sql, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ timeline: rows });
  });
});

// API: Link Guardian
app.post('/api/guardians', (req, res) => {
  const { guardian_id, user_phone } = req.body;
  // Find user by phone
  db.get('SELECT id FROM users WHERE phone_number = ?', [user_phone], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const sql = `INSERT INTO guardianships (guardian_id, user_id) VALUES (?, ?)`;
    db.run(sql, [guardian_id, user.id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, guardian_id, user_id: user.id });
    });
  });
});

// API: Get Guardians for a User
app.get('/api/users/:userId/guardians', (req, res) => {
  const { userId } = req.params;
  const sql = `
        SELECT u.id, u.nickname, u.phone_number 
        FROM guardianships g 
        JOIN users u ON g.guardian_id = u.id 
        WHERE g.user_id = ?`;
  db.all(sql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ guardians: rows });
  });
});

// API: Get Users for a Guardian
app.get('/api/guardians/:guardianId/users', (req, res) => {
  const { guardianId } = req.params;
  const sql = `
        SELECT u.id, u.nickname, u.phone_number, u.age, u.region,
        (SELECT status_type FROM status_updates WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as last_status,
        (SELECT created_at FROM status_updates WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as last_activity
        FROM guardianships g 
        JOIN users u ON g.user_id = u.id 
        WHERE g.guardian_id = ?`;
  db.all(sql, [guardianId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ users: rows });
  });
});


server.listen(port, () => { // Change app.listen to server.listen
  console.log(`Server is running on http://localhost:${port}`);
  // Start inactivity check
  setInterval(checkInactivity, 300000); // Check every 5 minutes
});
