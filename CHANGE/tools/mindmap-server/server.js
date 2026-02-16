const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity in this dev environment
    methods: ["GET", "POST"]
  }
});

// In-memory storage for the mind map state
// Default state with a root node
let mindMapState = {
  nodes: [
    { id: 'root', text: 'Central Idea', x: 400, y: 300, color: '#ffcc00' }
  ],
  links: []
};

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Send the current state to the new client
  socket.emit('initial_state', mindMapState);

  // Handle map updates
  socket.emit('update_map', mindMapState); // Ensure client is in sync immediately

  socket.on('update_map', (newState) => {
    // validate basic structure
    if (newState && Array.isArray(newState.nodes) && Array.isArray(newState.links)) {
      mindMapState = newState;
      // Broadcast to all OTHER clients (sender already has the state)
      socket.broadcast.emit('update_map', mindMapState);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });

  // Optional: Reset feature
  socket.on('reset_map', () => {
      mindMapState = {
          nodes: [{ id: 'root', text: 'Central Idea', x: 400, y: 300, color: '#ffcc00' }],
          links: []
      };
      io.emit('update_map', mindMapState);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Mind Map WebSocket server running on port ${PORT}`);
});
