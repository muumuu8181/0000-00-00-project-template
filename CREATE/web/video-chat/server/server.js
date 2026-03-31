const express = require('express');
const app = express();
const server = require('http').Server(app);
const io = require('socket.io')(server);
const path = require('path');

const PORT = 3001;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// Redirect root to a random room or index
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

io.on('connection', socket => {
    console.log('New connection:', socket.id);

    socket.on('join-room', (roomId, userId) => {
        console.log(`User ${userId} joined room ${roomId}`);
        socket.join(roomId);
        // Notify others in the room that a new user connected
        // They will initiate the call
        socket.to(roomId).emit('user-connected', userId);

        socket.on('disconnect', () => {
            console.log(`User ${userId} disconnected`);
            socket.to(roomId).emit('user-disconnected', userId);
        });

        // Chat Message Relay
        socket.on('chat-message', (message) => {
            socket.to(roomId).emit('chat-message', { userId, message });
        });
    });

    // Signaling Data Relay
    // relay the data to a specific user (to)
    // and include the sender's id (from) so the receiver knows who sent it
    socket.on('offer', (data) => {
        socket.to(data.to).emit('offer', { offer: data.offer, from: socket.id });
    });

    socket.on('answer', (data) => {
        socket.to(data.to).emit('answer', { answer: data.answer, from: socket.id });
    });

    socket.on('ice-candidate', (data) => {
        socket.to(data.to).emit('ice-candidate', { candidate: data.candidate, from: socket.id });
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
