// Chatbot Client Script

(function() {
    const WS_URL = 'ws://localhost:8080';
    let ws = null;
    let isOpen = false;

    function injectUI() {
        if (document.getElementById('chatbot-widget')) return;

        const container = document.createElement('div');
        container.id = 'chatbot-widget';
        container.innerHTML = `
            <div id="chatbot-button" onclick="toggleChat()">💬</div>
            <div id="chatbot-window" style="display: none;">
                <div class="chatbot-header">
                    <span>AI Chatbot</span>
                    <button class="close-btn" onclick="toggleChat()">×</button>
                </div>
                <div id="chatbot-messages"></div>
                <div class="chatbot-input-area">
                    <input type="text" id="chatbot-input-field" placeholder="Type a message...">
                    <button onclick="sendChatMessage()">Send</button>
                </div>
            </div>
        `;
        document.body.appendChild(container);

        // Event Listeners
        document.getElementById('chatbot-input-field').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }

    window.toggleChat = function() {
        const win = document.getElementById('chatbot-window');
        isOpen = !isOpen;
        win.style.display = isOpen ? 'flex' : 'none';

        if (isOpen && (!ws || ws.readyState !== WebSocket.OPEN)) {
            connect();
        }
    };

    function connect() {
        // Avoid multiple connections
        if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) return;

        addMessage('system', 'Connecting...');
        try {
            ws = new WebSocket(WS_URL);

            ws.onopen = () => {
                addMessage('system', 'Connected!');
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'message') {
                        addMessage('bot', data.text);
                    } else if (data.type === 'error') {
                        addMessage('error', data.text);
                    }
                } catch (e) {
                    console.error('Error parsing message:', e);
                }
            };

            ws.onclose = () => {
                addMessage('system', 'Disconnected.');
                ws = null;
            };

            ws.onerror = (e) => {
                console.error('WebSocket error:', e);
                addMessage('error', 'Connection error. Is the server running?');
            };
        } catch (e) {
            console.error(e);
            addMessage('error', 'Failed to connect.');
        }
    }

    window.sendChatMessage = function() {
        const input = document.getElementById('chatbot-input-field');
        const text = input.value.trim();
        if (!text) return;

        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ text: text }));
            addMessage('user', text);
            input.value = '';
        } else {
            addMessage('error', 'Not connected. Reconnecting...');
            connect();
        }
    };

    function addMessage(sender, text) {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.innerText = text;
        container.appendChild(msgDiv);
        container.scrollTop = container.scrollHeight;
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectUI);
    } else {
        injectUI();
    }
})();
