const WS_PORT = 8080;
// Use hostname to allow access from other devices/tabs
const WS_URL = `ws://${window.location.hostname}:${WS_PORT}`;

let ws;
let username = '';
let isTyping = false;
let typingTimeout = null;
let typingUsers = new Set();
let unreadCount = 0;
let isPageVisible = !document.hidden;

// DOM Elements
let loginOverlay, loginInput, loginButton, chatApp, messageList, messageInput, sendButton, userList, typingIndicator, currentUserDisplay, logoutButton;

// Initialize
function init() {
    // Initialize DOM elements here to ensure they exist
    loginOverlay = document.getElementById('login-overlay');
    loginInput = document.getElementById('login-username');
    loginButton = document.getElementById('login-button');
    chatApp = document.getElementById('chat-app');
    messageList = document.getElementById('messages-container');
    messageInput = document.getElementById('message-input');
    sendButton = document.getElementById('send-button');
    userList = document.getElementById('user-list');
    typingIndicator = document.getElementById('typing-indicator');
    currentUserDisplay = document.getElementById('current-user-display');
    logoutButton = document.getElementById('logout-button');

    const savedUsername = localStorage.getItem('chat_username');
    if (savedUsername) {
        username = savedUsername;
        loginInput.value = username;
        // Optionally auto-login
    }

    loginButton.addEventListener('click', handleLogin);
    loginInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    messageInput.addEventListener('input', handleTyping);

    if (logoutButton) {
        logoutButton.addEventListener('click', handleLogout);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    // Initial check
    handleVisibilityChange();
}

function handleVisibilityChange() {
    if (document.hidden) {
        isPageVisible = false;
    } else {
        isPageVisible = true;
        unreadCount = 0;
        updateTitle();
    }
}

function updateTitle() {
    if (unreadCount > 0) {
        document.title = `(${unreadCount}) リアルタイムチャット`;
    } else {
        document.title = 'リアルタイムチャット';
    }
}

function handleLogin() {
    const inputName = loginInput.value.trim();
    if (inputName) {
        username = inputName;
        localStorage.setItem('chat_username', username);

        loginOverlay.style.display = 'none';

        if (currentUserDisplay) {
            currentUserDisplay.textContent = `ログイン中: ${username}`;
        }

        connect();
    }
}

function handleLogout() {
    localStorage.removeItem('chat_username');
    if (ws) {
        ws.close();
    }
    username = '';

    // Reset UI
    loginOverlay.style.display = 'flex';
    loginInput.value = '';
    messageList.innerHTML = '';
    userList.innerHTML = '';
    typingUsers.clear();
    updateTypingUI();

    if (currentUserDisplay) {
        currentUserDisplay.textContent = '未ログイン';
    }
}

function connect() {
    // Check if WS is already open
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        return;
    }

    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
        console.log('Connected to server');
        ws.send(JSON.stringify({
            type: 'login',
            username: username
        }));
    };

    ws.onmessage = (event) => {
        try {
            const message = JSON.parse(event.data);
            handleServerMessage(message);
        } catch (e) {
            console.error('Error parsing message:', e);
        }
    };

    ws.onclose = () => {
        console.log('Disconnected from server');
        // Only reconnect if we have a username (didn't logout)
        if (username) {
            setTimeout(connect, 3000);
        }
    };

    ws.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
}

function handleServerMessage(message) {
    switch (message.type) {
        case 'history':
            renderHistory(message.data);
            break;
        case 'chat':
            appendMessage(message.data);
            if (!isPageVisible) {
                unreadCount++;
                updateTitle();
            }
            break;
        case 'users':
            updateUserList(message.data);
            break;
        case 'typing':
            handleTypingMessage(message.username, message.isTyping);
            break;
        default:
            console.log('Unknown message type:', message.type);
    }
}

function renderHistory(history) {
    messageList.innerHTML = '';
    history.forEach(msg => {
        appendMessage(msg, false);
    });
    scrollToBottom();
}

function appendMessage(msg, shouldScroll = true) {
    const isSelf = msg.sender === username;
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isSelf ? 'sent' : 'received'}`;

    const senderSpan = document.createElement('span');
    senderSpan.className = 'message-sender';
    senderSpan.textContent = isSelf ? 'あなた' : msg.sender;

    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = msg.text;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = new Date(msg.timestamp).toLocaleTimeString();

    messageDiv.appendChild(senderSpan);
    messageDiv.appendChild(textDiv);
    messageDiv.appendChild(timeSpan);

    messageList.appendChild(messageDiv);

    if (shouldScroll) {
        scrollToBottom();
    }
}

function scrollToBottom() {
    messageList.scrollTop = messageList.scrollHeight;
}

function sendMessage() {
    const text = messageInput.value.trim();
    if (text && ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
            type: 'chat',
            text: text
        }));
        messageInput.value = '';

        // Stop typing immediately
        if (isTyping) {
            isTyping = false;
            clearTimeout(typingTimeout);
            ws.send(JSON.stringify({ type: 'typing', isTyping: false }));
        }
    }
}

function updateUserList(users) {
    userList.innerHTML = '';
    users.forEach(user => {
        const li = document.createElement('li');

        const statusDiv = document.createElement('div');
        statusDiv.className = 'user-status';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = user === username ? `${user} (あなた)` : user;

        li.appendChild(statusDiv);
        li.appendChild(nameSpan);
        userList.appendChild(li);
    });
}

// Typing handling
function handleTyping() {
    if (!isTyping) {
        isTyping = true;
        ws.send(JSON.stringify({ type: 'typing', isTyping: true }));
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        isTyping = false;
        ws.send(JSON.stringify({ type: 'typing', isTyping: false }));
    }, 2000);
}

function handleTypingMessage(typerName, isTyping) {
    if (isTyping) {
        typingUsers.add(typerName);
    } else {
        typingUsers.delete(typerName);
    }
    updateTypingUI();
}

function updateTypingUI() {
    if (typingUsers.size > 0) {
        const users = Array.from(typingUsers).join(', ');
        typingIndicator.textContent = `${users} が入力中...`;
        typingIndicator.style.display = 'block';
    } else {
        typingIndicator.style.display = 'none';
        typingIndicator.textContent = '';
    }
}

// Run init when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
