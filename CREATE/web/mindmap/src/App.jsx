import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import MindMap from './components/MindMap.jsx';
import Toolbar from './components/Toolbar.jsx';

// Styling for the App container
const appStyle = {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    position: 'relative' // Needed for absolute positioning of Toolbar
};

function App() {
    const [data, setData] = useState({ nodes: [], links: [] });
    const socketRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const newSocket = io('http://localhost:3001');
        socketRef.current = newSocket;

        newSocket.on('connect', () => {
            console.log('Connected to server');
            setIsConnected(true);
        });

        newSocket.on('initial_state', (initialData) => {
            console.log('Initial state:', initialData);
            setData(initialData);
        });

        newSocket.on('update_map', (updatedData) => {
            console.log('Remote update:', updatedData);
            setData(updatedData);
        });

        return () => newSocket.close();
    }, []);

    const handleUpdate = useCallback((newData) => {
        // Optimistic update
        setData(newData);
        if (socketRef.current) {
            socketRef.current.emit('update_map', newData);
        }
    }, []);

    const handleReset = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.emit('reset_map');
        }
    }, []);

    return (
        <div style={appStyle}>
            <Toolbar data={data} onReset={handleReset} />
            <MindMap data={data} onUpdate={handleUpdate} />
        </div>
    );
}

export default App;
