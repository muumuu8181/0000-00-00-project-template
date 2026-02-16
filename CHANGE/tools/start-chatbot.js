const { spawn } = require('child_process');
const path = require('path');

const serverPath = path.resolve(__dirname, '../../CREATE/chatbot/server.js');
console.log(`Starting Chatbot Server: ${serverPath}`);

const child = spawn('node', [serverPath], { stdio: 'inherit' });

child.on('close', (code) => {
    console.log(`Chatbot server exited with code ${code}`);
});
