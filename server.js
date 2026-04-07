const WebSocket = require('ws');
const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');

const PORT = 8080;
const HISTORY_FILE = path.join(__dirname, 'chat_history.json');
const MAX_HISTORY = 100;

const wss = new WebSocket.Server({ port: PORT });

// Store connected clients and their usernames
// Map<WebSocket, string>
const clients = new Map();

// Load history from file
let history = [];
try {
    if (fs.existsSync(HISTORY_FILE)) {
        const data = fs.readFileSync(HISTORY_FILE, 'utf8');
        history = JSON.parse(data);
    }
} catch (err) {
    console.error('Error loading history:', err);
    history = [];
}

function broadcast(message, excludeClient = null) {
    const jsonMessage = JSON.stringify(message);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN && client !== excludeClient) {
            client.send(jsonMessage);
        }
    });
}

function broadcastUserList() {
    const onlineUsers = Array.from(clients.values()).filter(username => username);
    broadcast({
        type: 'users',
        data: onlineUsers
    });
}

let isSaving = false;
let needsSave = false;

async function saveHistory() {
    if (isSaving) {
        needsSave = true;
        return;
    }
    isSaving = true;
    try {
        await fsPromises.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
    } catch (err) {
        console.error('Error saving history:', err);
    } finally {
        isSaving = false;
        if (needsSave) {
            needsSave = false;
            saveHistory();
        }
    }
}

wss.on('listening', () => {
    console.log(`Chat Server is running on ws://localhost:${PORT}`);
});

wss.on('connection', (ws) => {
    console.log('New client connected');

    // Send history to new client
    ws.send(JSON.stringify({
        type: 'history',
        data: history
    }));

    // Handle incoming messages
    ws.on('message', (message) => {
        try {
            const parsedMessage = JSON.parse(message);

            switch (parsedMessage.type) {
                case 'login':
                    const username = parsedMessage.username;
                    if (username) {
                        clients.set(ws, username);
                        console.log(`User logged in: ${username}`);
                        broadcastUserList();

                        // Optional: Broadcast join message
                        /*
                        broadcast({
                            type: 'notification',
                            message: `${username} joined the chat`
                        });
                        */
                    }
                    break;

                case 'chat':
                    if (clients.has(ws)) {
                        const sender = clients.get(ws);
                        const chatMsg = {
                            id: Date.now(),
                            sender: sender,
                            text: parsedMessage.text,
                            timestamp: new Date().toISOString()
                        };

                        history.push(chatMsg);
                        if (history.length > MAX_HISTORY) {
                            history.shift();
                        }
                        saveHistory();

                        broadcast({
                            type: 'chat',
                            data: chatMsg
                        });
                    }
                    break;

                case 'typing':
                    if (clients.has(ws)) {
                        const sender = clients.get(ws);
                        broadcast({
                            type: 'typing',
                            username: sender,
                            isTyping: parsedMessage.isTyping
                        }, ws); // Exclude sender
                    }
                    break;

                default:
                    console.log('Unknown message type:', parsedMessage.type);
            }
        } catch (err) {
            console.error('Error processing message:', err);
        }
    });

    ws.on('close', () => {
        if (clients.has(ws)) {
            const username = clients.get(ws);
            console.log(`User disconnected: ${username}`);
            clients.delete(ws);
            broadcastUserList();
        }
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});
