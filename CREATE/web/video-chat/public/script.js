const socket = io('/');
const videoGrid = document.getElementById('video-grid');
const myVideo = document.createElement('video');
myVideo.muted = true; // Mute your own video

const peers = {}; // Store peer connections: { socketId: RTCPeerConnection }
let myStream;
let originalVideoTrack;

// STUN servers
const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// Get Room ID from URL or default
const ROOM_ID = window.location.hash.substring(1) || 'lobby';
console.log('Room ID:', ROOM_ID);

// 1. Get User Media
navigator.mediaDevices.getUserMedia({
    video: true,
    audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
    }
}).then(stream => {
    myStream = stream;
    originalVideoTrack = stream.getVideoTracks()[0];
    addVideoStream(myVideo, stream, 'local');

    // 2. Join Room
    socket.emit('join-room', ROOM_ID, socket.id); // Using socket.id as user ID for simplicity

    // 3. Handle new user connection (Existing users initiate connection to new user)
    socket.on('user-connected', userId => {
        console.log('User connected:', userId);
        connectToNewUser(userId, stream);
    });

    // 4. Handle Incoming Offer
    socket.on('offer', async (data) => {
        console.log('Received offer from:', data.from);
        const peerConnection = createPeerConnection(data.from, stream);
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        socket.emit('answer', {
            answer: answer,
            to: data.from
        });
    });

    // 5. Handle Incoming Answer
    socket.on('answer', async (data) => {
        console.log('Received answer from:', data.from);
        const peerConnection = peers[data.from];
        if (peerConnection) {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
        }
    });

    // 6. Handle Incoming ICE Candidate
    socket.on('ice-candidate', async (data) => {
        const peerConnection = peers[data.from];
        if (peerConnection) {
            try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
            } catch (e) {
                console.error('Error adding received ice candidate', e);
            }
        }
    });

    // 7. Handle User Disconnect
    socket.on('user-disconnected', userId => {
        if (peers[userId]) {
            peers[userId].close();
            // Remove video element associated with this user
            const videoWrapper = document.getElementById('wrapper-' + userId);
            if (videoWrapper) videoWrapper.remove();
            delete peers[userId];
        }
    });

}).catch(err => {
    console.error('Failed to get local stream', err);
    alert('Could not access camera/microphone. Please allow permissions.');
});


function createPeerConnection(userId, stream) {
    const peerConnection = new RTCPeerConnection(configuration);
    peers[userId] = peerConnection;

    // Add local tracks to the connection
    stream.getTracks().forEach(track => {
        peerConnection.addTrack(track, stream);
    });

    // Handle ICE candidates
    peerConnection.onicecandidate = event => {
        if (event.candidate) {
            socket.emit('ice-candidate', {
                candidate: event.candidate,
                to: userId
            });
        }
    };

    // Handle incoming stream (Remote video)
    peerConnection.ontrack = event => {
        const remoteStream = event.streams[0];
        // Check if video element already exists
        let video = document.getElementById(userId);
        if (!video) {
            video = document.createElement('video');
            video.id = userId;
            addVideoStream(video, remoteStream, userId);
        }
    };

    return peerConnection;
}

async function connectToNewUser(userId, stream) {
    // We are the initiator
    const peerConnection = createPeerConnection(userId, stream);

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    socket.emit('offer', {
        offer: offer,
        to: userId
    });
}

function addVideoStream(video, stream, userId) {
    video.srcObject = stream;
    video.addEventListener('loadedmetadata', () => {
        video.play();
    });

    // Add wrapper for styling if needed, currently just appending video
    // Maybe wrap in a div with userId label
    const videoWrapper = document.createElement('div');
    videoWrapper.className = 'video-wrapper';
    videoWrapper.id = 'wrapper-' + userId;
    videoWrapper.appendChild(video);

    if (userId === 'local') {
        const label = document.createElement('div');
        label.innerText = 'You';
        label.className = 'video-label';
        // videoWrapper.appendChild(label); // Optional
    }

    videoGrid.append(videoWrapper);
}

// ==========================================
// Features: Chat, Recording, Controls
// ==========================================

// --- Chat Logic ---
const chatContainer = document.getElementById('chat-container');
const chatToggleBtn = document.getElementById('chat-toggle-btn');
const closeChatBtn = document.getElementById('close-chat-btn');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const chatMessages = document.getElementById('chat-messages');

if (chatToggleBtn) {
    chatToggleBtn.addEventListener('click', () => {
        chatContainer.classList.toggle('open');
    });
}

if (closeChatBtn) {
    closeChatBtn.addEventListener('click', () => {
        chatContainer.classList.remove('open');
    });
}

function appendMessage(message, isSelf) {
    const messageElement = document.createElement('div');
    messageElement.innerText = message;
    messageElement.classList.add('message');
    if (isSelf) messageElement.classList.add('self');
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
}

if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function sendMessage() {
    const message = chatInput.value;
    if (message.trim() !== '') {
        appendMessage(message, true);
        socket.emit('chat-message', message);
        chatInput.value = '';
    }
}

socket.on('chat-message', (data) => {
    // data contains { userId, message }
    appendMessage(`${data.userId.substr(0, 5)}: ${data.message}`, false);
});

// --- Controls Logic (Mute/Camera/Leave) ---
const muteBtn = document.getElementById('mute-btn');
const cameraBtn = document.getElementById('camera-btn');
const leaveBtn = document.getElementById('leave-btn');

if (muteBtn) {
    muteBtn.addEventListener('click', () => {
        if (myStream) {
            const audioTrack = myStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                muteBtn.classList.toggle('active'); // active means MUTED in some UI, but here we toggle state
                // Let's match the icon
                muteBtn.innerHTML = audioTrack.enabled ? '<i class="fas fa-microphone"></i>' : '<i class="fas fa-microphone-slash"></i>';
                if (!audioTrack.enabled) muteBtn.classList.add('danger'); else muteBtn.classList.remove('danger');
            }
        }
    });
}

if (cameraBtn) {
    cameraBtn.addEventListener('click', () => {
        if (myStream) {
            const videoTrack = myStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                cameraBtn.innerHTML = videoTrack.enabled ? '<i class="fas fa-video"></i>' : '<i class="fas fa-video-slash"></i>';
                if (!videoTrack.enabled) cameraBtn.classList.add('danger'); else cameraBtn.classList.remove('danger');
            }
        }
    });
}

if (leaveBtn) {
    leaveBtn.addEventListener('click', () => {
        window.location.href = '/'; // Reload or redirect
    });
}


// --- Recording Logic ---
const recordBtn = document.getElementById('record-btn');
let mediaRecorder;
let recordedChunks = [];

if (recordBtn) {
    recordBtn.addEventListener('click', () => {
        if (!myStream) return;

        if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
            recordBtn.classList.remove('recording');
            recordBtn.innerHTML = '<i class="fas fa-circle"></i>';
            recordBtn.title = "録画開始";
        } else {
            startRecording();
            recordBtn.classList.add('recording');
            recordBtn.innerHTML = '<i class="fas fa-stop"></i>';
            recordBtn.title = "録画停止";
        }
    });
}

function startRecording() {
    recordedChunks = [];
    const options = { mimeType: 'video/webm; codecs=vp9' };

    try {
        mediaRecorder = new MediaRecorder(myStream, options);
    } catch (e) {
        console.error('Exception while creating MediaRecorder:', e);
        // Fallback for Safari/others
        try {
            mediaRecorder = new MediaRecorder(myStream);
        } catch (e2) {
             alert('MediaRecorder not supported');
             return;
        }
    }

    mediaRecorder.ondataavailable = handleDataAvailable;
    mediaRecorder.onstop = handleStop;
    mediaRecorder.start();
    console.log('MediaRecorder started', mediaRecorder);
}

function handleDataAvailable(event) {
    if (event.data.size > 0) {
        recordedChunks.push(event.data);
    }
}

function handleStop(event) {
    console.log('Recorder stopped: ', event);
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.style = 'display: none';
    a.href = url;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    a.download = `recording-${timestamp}.webm`;
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
}

// ==========================================
// Screen Share & Virtual Background
// ==========================================

const screenShareBtn = document.getElementById('screen-share-btn');
const backgroundBlurBtn = document.getElementById('background-blur-btn');
const outputCanvas = document.getElementById('output-canvas');
const canvasCtx = outputCanvas ? outputCanvas.getContext('2d') : null;

let isScreenSharing = false;
let isVirtualBackground = false;
let animationId = null;
let selfieSegmentation = null;

// Initialize MediaPipe if available
if (typeof SelfieSegmentation !== 'undefined') {
    selfieSegmentation = new SelfieSegmentation({locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`;
    }});
    selfieSegmentation.setOptions({
        modelSelection: 1,
    });
    selfieSegmentation.onResults(onResults);
}

function onResults(results) {
    if (!outputCanvas || !canvasCtx) return;

    outputCanvas.width = results.image.width;
    outputCanvas.height = results.image.height;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
    canvasCtx.drawImage(results.segmentationMask, 0, 0, outputCanvas.width, outputCanvas.height);

    // Only overwrite existing pixels.
    canvasCtx.globalCompositeOperation = 'source-in';
    canvasCtx.drawImage(results.image, 0, 0, outputCanvas.width, outputCanvas.height);

    // Only overwrite missing pixels.
    canvasCtx.globalCompositeOperation = 'destination-over';
    // Blur the background
    canvasCtx.filter = 'blur(10px)';
    canvasCtx.drawImage(results.image, 0, 0, outputCanvas.width, outputCanvas.height);
    canvasCtx.filter = 'none';

    canvasCtx.restore();
}

async function startVirtualBackground() {
    if (!originalVideoTrack) {
        console.error("No original video track");
        return;
    }

    const videoElement = document.createElement('video');
    videoElement.srcObject = new MediaStream([originalVideoTrack]);
    videoElement.muted = true;
    videoElement.onloadedmetadata = () => {
        videoElement.play();
        update();
    };

    async function update() {
        if (!isVirtualBackground) return;
        await selfieSegmentation.send({image: videoElement});
        animationId = requestAnimationFrame(update);
    }

    const canvasStream = outputCanvas.captureStream(30);
    const newTrack = canvasStream.getVideoTracks()[0];
    replaceVideoTrack(newTrack);
}

function stopVirtualBackground() {
    cancelAnimationFrame(animationId);
    if (originalVideoTrack) {
        replaceVideoTrack(originalVideoTrack);
    }
}

if (backgroundBlurBtn) {
    backgroundBlurBtn.addEventListener('click', () => {
        if (!selfieSegmentation) {
            alert('Virtual Background module not loaded yet.');
            return;
        }

        isVirtualBackground = !isVirtualBackground;

        if (isVirtualBackground) {
            backgroundBlurBtn.classList.add('active');
            if (isScreenSharing) stopScreenShare();
            startVirtualBackground();
        } else {
            backgroundBlurBtn.classList.remove('active');
            stopVirtualBackground();
        }
    });
}

// Screen Share
async function startScreenShare() {
    try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = displayStream.getVideoTracks()[0];

        replaceVideoTrack(screenTrack);
        isScreenSharing = true;
        screenShareBtn.classList.add('active');

        screenTrack.onended = () => {
            stopScreenShare();
        };
    } catch (err) {
        console.error("Error sharing screen", err);
    }
}

function stopScreenShare() {
    isScreenSharing = false;
    screenShareBtn.classList.remove('active');

    if (originalVideoTrack) {
        replaceVideoTrack(originalVideoTrack);
    }

    // If virtual background was active before, user needs to toggle it again.
    if (isVirtualBackground) {
        isVirtualBackground = false;
        backgroundBlurBtn.classList.remove('active');
        stopVirtualBackground();
    }
}

if (screenShareBtn) {
    screenShareBtn.addEventListener('click', () => {
        if (isScreenSharing) {
            stopScreenShare();
        } else {
            if (isVirtualBackground) {
                 isVirtualBackground = false;
                 backgroundBlurBtn.classList.remove('active');
                 stopVirtualBackground();
            }
            startScreenShare();
        }
    });
}


function replaceVideoTrack(newTrack) {
    if (!myStream) return;

    const oldTrack = myStream.getVideoTracks()[0];
    if (oldTrack && oldTrack !== originalVideoTrack) {
        // Stop old track if it's not the original camera track (e.g. screen share or canvas stream)
        // Actually, canvas stream track needs to be stopped?
        // Let's just remove it.
        oldTrack.stop();
    }

    // Note: oldTrack.stop() might kill the camera if we are not careful.
    // That's why we compare with originalVideoTrack.
    // But replaceVideoTrack(originalVideoTrack) is called to restore.
    // If we are replacing camera with screen, oldTrack IS originalVideoTrack.
    // We should NOT stop originalVideoTrack.
    if (oldTrack && oldTrack === originalVideoTrack) {
        // Do not stop the camera track
        myStream.removeTrack(oldTrack);
    } else if (oldTrack) {
        myStream.removeTrack(oldTrack);
        oldTrack.stop();
    }

    myStream.addTrack(newTrack);

    // Update local video
    // Reconstruct stream to ensure UI update
    myVideo.srcObject = new MediaStream([newTrack, ...myStream.getAudioTracks()]);

    // Replace in Peer Connections
    Object.values(peers).forEach(peerConnection => {
        const senders = peerConnection.getSenders();
        const sender = senders.find(s => s.track && s.track.kind === 'video');
        if (sender) {
            sender.replaceTrack(newTrack);
        }
    });
}
