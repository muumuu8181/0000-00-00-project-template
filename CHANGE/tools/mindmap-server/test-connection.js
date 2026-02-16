const { io } = require('socket.io-client');

const SERVER_URL = 'http://localhost:3001';

console.log('--- Test Start ---');

// Client 1
const socket1 = io(SERVER_URL);

socket1.on('connect', () => {
    console.log('Client 1 Connected');
});

socket1.on('initial_state', (data) => {
    console.log('Client 1 Received Initial State. Node count:', data.nodes.length);

    // Modify state
    const newData = {
        nodes: [...data.nodes, { id: 'test-node', text: 'Test Node', x: 100, y: 100 }],
        links: []
    };

    console.log('Client 1 Emitting Update...');
    socket1.emit('update_map', newData);

    // Give server a moment to process, then disconnect
    setTimeout(() => {
        socket1.disconnect();
        console.log('Client 1 Disconnected');
        startClient2();
    }, 500);
});

function startClient2() {
    const socket2 = io(SERVER_URL);

    socket2.on('connect', () => {
        console.log('Client 2 Connected');
    });

    socket2.on('initial_state', (data) => {
        console.log('Client 2 Received Initial State. Node count:', data.nodes.length);
        const testNode = data.nodes.find(n => n.id === 'test-node');

        if (testNode) {
            console.log('SUCCESS: Client 2 received the updated state from Client 1.');
            socket2.disconnect();
            process.exit(0);
        } else {
            console.error('FAILURE: Client 2 did not receive the updated state.');
            socket2.disconnect();
            process.exit(1);
        }
    });
}

// Timeout
setTimeout(() => {
    console.error('TIMEOUT: Test took too long.');
    process.exit(1);
}, 5000);
