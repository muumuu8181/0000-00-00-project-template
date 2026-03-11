import React from 'react';

const MenuBarExtra = ({ children, title }: any) => React.createElement('div', { 'data-testid': 'menubar-extra', title }, children);
(MenuBarExtra as any).Item = ({ title, subtitle }: any) => React.createElement('div', { 'data-testid': 'menubar-item' }, `${title}${subtitle ? ' ' + subtitle : ''}`);
(MenuBarExtra as any).Section = ({ children, title }: any) => React.createElement('div', { 'data-testid': 'menubar-section', title }, children);

export { MenuBarExtra };

export const Icon = {
    Monitor: 'monitor-icon',
    Circle: 'circle-icon',
    HardDrive: 'harddrive-icon',
    Plug: 'plug-icon',
    Battery: 'battery-icon',
    Desktop: 'desktop-icon'
};

export const Color = {
    Red: 'red',
    PrimaryText: 'text'
};

export const getPreferenceValues = () => ({ cpuWarning: '80', memoryWarning: '80' });
