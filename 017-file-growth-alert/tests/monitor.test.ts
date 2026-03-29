import { expect } from 'chai';
import { FileGrowthMonitor } from '../src/monitor';

describe('FileGrowthMonitor', () => {
  let monitor: FileGrowthMonitor;
  const filePath = '/test/file.txt';

  beforeEach(() => {
    monitor = new FileGrowthMonitor(5, 100); // history 5, threshold 100
  });

  it('should initialize correctly', () => {
    expect(monitor).to.be.instanceOf(FileGrowthMonitor);
  });

  it('should handle first save (no history)', () => {
    const result = monitor.processFile(filePath, 1000);
    expect(result.diff).to.equal(0);
    expect(result.previousSize).to.be.undefined;
    expect(result.isAlert).to.be.false;
    expect(result.history).to.deep.equal([1000]);
  });

  it('should calculate diff correctly on second save', () => {
    monitor.processFile(filePath, 1000);
    const result = monitor.processFile(filePath, 1050);

    expect(result.diff).to.equal(50);
    expect(result.previousSize).to.equal(1000);
    expect(result.isAlert).to.be.false; // 50 < 100
    expect(result.history).to.deep.equal([1000, 1050]);
  });

  it('should trigger alert when growth exceeds threshold', () => {
    monitor.processFile(filePath, 1000);
    const result = monitor.processFile(filePath, 1200); // +200

    expect(result.diff).to.equal(200);
    expect(result.isAlert).to.be.true; // 200 > 100
  });

  it('should not trigger alert when shrinking', () => {
    monitor.processFile(filePath, 1000);
    const result = monitor.processFile(filePath, 900); // -100

    expect(result.diff).to.equal(-100);
    expect(result.isAlert).to.be.false;
  });

  it('should respect max history size', () => {
    // configured with 5
    for (let i = 1; i <= 6; i++) {
      monitor.processFile(filePath, i * 100);
    }

    const history = monitor.getHistory(filePath);
    expect(history.length).to.equal(5);
    expect(history).to.deep.equal([200, 300, 400, 500, 600]);
  });

  it('should update config correctly', () => {
    monitor.updateConfig(3, 10);

    // Fill history
    monitor.processFile(filePath, 100);
    monitor.processFile(filePath, 115); // +15, > 10 => Alert

    const result = monitor.processFile(filePath, 120); // +5, < 10 => No Alert

    expect(result.isAlert).to.be.false;

    // Check history size limit
    monitor.processFile(filePath, 130);
    monitor.processFile(filePath, 140);
    // Should have trimmed to 3
    expect(monitor.getHistory(filePath).length).to.equal(3);
  });

  it('should handle separate history for separate files', () => {
    const file2 = '/test/file2.txt';
    monitor.processFile(filePath, 100);
    monitor.processFile(file2, 500);

    expect(monitor.getHistory(filePath)).to.deep.equal([100]);
    expect(monitor.getHistory(file2)).to.deep.equal([500]);
  });

  it('should clear history', () => {
    monitor.processFile(filePath, 100);
    monitor.clearHistory();
    expect(monitor.getHistory(filePath)).to.deep.equal([]);
  });
});
