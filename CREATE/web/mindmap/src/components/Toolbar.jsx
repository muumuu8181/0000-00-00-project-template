import React from 'react';

const toolbarStyle = {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 100,
    background: 'white',
    padding: '10px',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '10px'
};

const buttonStyle = {
    padding: '8px 12px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    background: '#f8f9fa',
    cursor: 'pointer',
    fontSize: '14px'
};

const Toolbar = ({ data, onReset }) => {
    const handleExport = () => {
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mindmap.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div style={toolbarStyle}>
            <button style={buttonStyle} onClick={onReset}>Clear Map</button>
            <button style={buttonStyle} onClick={handleExport}>Export JSON</button>
        </div>
    );
};

export default Toolbar;
