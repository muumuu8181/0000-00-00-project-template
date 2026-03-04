import { useState, useEffect } from 'react';

const FREQUENCIES = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];

export const useEqualizer = (
  audioContext: AudioContext | null,
  sourceNode: MediaElementAudioSourceNode | null
) => {
  const [filters, setFilters] = useState<BiquadFilterNode[]>([]);
  const [gains, setGains] = useState<number[]>(new Array(FREQUENCIES.length).fill(0));

  useEffect(() => {
    if (!audioContext || !sourceNode) return;

    // Create filters
    const newFilters = FREQUENCIES.map((freq) => {
      const filter = audioContext.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1;
      filter.gain.value = 0;
      return filter;
    });

    // Disconnect default connection
    try {
        sourceNode.disconnect();
    } catch (e) {
        // Ignore if not connected
    }

    // Connect chain: source -> filter[0] -> ... -> filter[n] -> destination
    let previousNode: AudioNode = sourceNode;
    newFilters.forEach((filter) => {
      previousNode.connect(filter);
      previousNode = filter;
    });
    previousNode.connect(audioContext.destination);

    setFilters(newFilters);

    // Apply current gains to new filters (in case re-initialized)
    newFilters.forEach((filter, index) => {
        filter.gain.value = gains[index];
    });

    return () => {
      newFilters.forEach(f => f.disconnect());
      // Restore direct connection on cleanup
      if (sourceNode) {
          try {
              sourceNode.disconnect();
              sourceNode.connect(audioContext.destination);
          } catch (e) {}
      }
    };
  }, [audioContext, sourceNode]); // Re-run only if context/source changes

  const setBandGain = (index: number, value: number) => {
    const newGains = [...gains];
    newGains[index] = value;
    setGains(newGains);

    if (filters[index]) {
      filters[index].gain.value = value;
    }
  };

  return {
    bands: FREQUENCIES,
    gains,
    setBandGain
  };
};
