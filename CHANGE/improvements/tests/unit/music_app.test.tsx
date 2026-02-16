import { describe, it, expect, vi, beforeAll } from 'vitest';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import App from '../../../../CREATE/web/music_app/src/App';

// Mock Web Audio API
beforeAll(() => {
  global.AudioContext = vi.fn().mockImplementation(() => ({
    createMediaElementSource: () => ({ connect: vi.fn(), disconnect: vi.fn() }),
    createBiquadFilter: () => ({
      connect: vi.fn(),
      disconnect: vi.fn(),
      frequency: { value: 0 },
      Q: { value: 0 },
      gain: { value: 0 },
      type: 'peaking'
    }),
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    state: 'running',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  // Mock HTMLMediaElement functions that are not implemented in JSDOM
  window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.pause = vi.fn();
});

describe('Music App Component', () => {
  it('renders the main interface components', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    await act(async () => {
        const root = createRoot(container);
        root.render(<App />);
    });

    // Check for main sections
    expect(container.textContent).toContain('Music Stream');
    expect(container.textContent).toContain('Equalizer');
    expect(container.textContent).toContain('Playlist');
    expect(container.textContent).toContain('Lyrics');
    expect(container.textContent).toContain('Recommended for You');

    // Cleanup
    document.body.removeChild(container);
  });
});
