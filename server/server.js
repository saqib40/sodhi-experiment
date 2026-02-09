const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// --- MOCK DATA ---
let users = [
    { id: 1, username: 'admin', password: 'password', role: 'admin', gender: 'Male' },
    { id: 2, username: 'student1', password: 'password', role: 'student', gender: 'Male' },
    { id: 3, username: 'student2', password: 'password', role: 'student', gender: 'Female' },
    { id: 4, username: 'john_doe', password: 'password', role: 'student', gender: 'Male' },
    { id: 5, username: 'jane_doe', password: 'password', role: 'student', gender: 'Female' }
];

let rooms = [
    { id: 1, name: "Room 101", type: "Boys", capacity: 2, current_occupants: 1, occupants: [2] }, // Available
    { id: 2, name: "Room 102", type: "Boys", capacity: 2, current_occupants: 2, occupants: [4, 99] }, // Full
    { id: 3, name: "Room 103", type: "Boys", capacity: 2, current_occupants: 0, occupants: [] }, // Empty
    { id: 6, name: "Room 201", type: "Girls", capacity: 2, current_occupants: 1, occupants: [3] },
    { id: 7, name: "Room 202", type: "Girls", capacity: 2, current_occupants: 0, occupants: [] },
    { id: 8, name: "Room 203", type: "Girls", capacity: 2, current_occupants: 2, occupants: [5, 100] } // Full
];

let requests = [];

// --- ROUTES ---

// 1. Auth
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ message: 'Login successful', user });
});

app.post('/api/auth/register', (req, res) => {
    const { username, password, role, gender } = req.body;
    if (users.find(u => u.username === username)) return res.status(400).json({ message: 'User exists' });
    const newUser = { id: users.length + 1, username, password, role, gender };
    users.push(newUser);
    res.status(201).json({ message: 'User registered', user: newUser });
});

// 2. Get Rooms (Gender Filtered)
app.get('/api/rooms', (req, res) => {
    const { gender } = req.query;
    // Map backend "Boys/Girls" to frontend "Male/Female"
    const targetType = gender === 'Male' ? 'Boys' : 'Girls';
    const filteredRooms = rooms.filter(r => r.type === targetType);
    res.json(filteredRooms);
});

// 3. Book Room (Logic: Instant if open, Request if full)
app.post('/api/rooms/book', (req, res) => {
    const userId = parseInt(req.body.userId);
    const roomId = parseInt(req.body.roomId);

    const room = rooms.find(r => r.id === roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Check if user is already IN a room
    const alreadyAllocated = rooms.some(r => r.occupants.includes(userId));
    if (alreadyAllocated) return res.status(400).json({ message: 'You already have a room.' });

    // Check for pending requests
    const existingRequest = requests.find(r => r.userId === userId && r.status === 'pending');
    if (existingRequest) return res.status(400).json({ message: 'You have a pending request.' });

    const isFull = room.current_occupants >= room.capacity;

    const newRequest = {
        id: requests.length + 1,
        userId,
        roomId,
        status: isFull ? 'pending' : 'approved',
        timestamp: new Date()
    };

    if (!isFull) {
        room.current_occupants++;
        room.occupants.push(userId);
        res.json({ message: 'Booking Successful (Instant)', request: newRequest });
    } else {
        requests.push(newRequest);
        res.json({ message: 'Room Full. Request sent to Admin.', request: newRequest });
    }
});

// 4. Admin: Get Requests
app.get('/api/admin/requests', (req, res) => {
    const enrichedRequests = requests.map(req => {
        const user = users.find(u => u.id === req.userId);
        const room = rooms.find(r => r.id === req.roomId);
        return { ...req, userName: user?.username, roomName: room?.name };
    });
    res.json(enrichedRequests);
});

// 5. Admin: Handle Request
app.post('/api/admin/requests/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { action } = req.body;
    const request = requests.find(r => r.id === id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (action === 'approve') {
        const room = rooms.find(r => r.id === request.roomId);
        if (room.current_occupants >= room.capacity) return res.status(400).json({ message: 'Room is full' });

        // Prevent double booking if they got another room meanwhile
        if (rooms.some(r => r.occupants.includes(request.userId))) {
            request.status = 'rejected';
            return res.status(400).json({ message: 'User already has a room.' });
        }

        room.current_occupants++;
        room.occupants.push(request.userId);
        request.status = 'approved';
        res.json({ message: 'Approved' });
    } else {
        request.status = 'rejected';
        res.json({ message: 'Rejected' });
    }
});

// 6. User Status
app.get('/api/users/:id/status', (req, res) => {
    const id = parseInt(req.params.id);
    const room = rooms.find(r => r.occupants.includes(id));
    if (room) return res.json({ status: 'Allocated', roomName: room.name });

    const request = requests.filter(r => r.userId === id).pop(); // Get latest
    if (request) return res.json({ status: request.status, roomName: rooms.find(r => r.id === request.roomId)?.name });

    res.json({ status: 'None' });
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
