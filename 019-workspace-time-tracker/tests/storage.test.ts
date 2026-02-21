import { Storage, TimeLog } from '../src/storage';
import { expect } from 'chai';
import * as fs from 'fs';
import * as path from 'path';

describe('Storage', () => {
    const dbPath = path.join(__dirname, 'test.sqlite');
    let storage: Storage;

    beforeEach(() => {
        if (fs.existsSync(dbPath)) {
            fs.unlinkSync(dbPath);
        }
        storage = new Storage(dbPath);
    });

    afterEach(() => {
        storage.close();
        if (fs.existsSync(dbPath)) {
            fs.unlinkSync(dbPath);
        }
    });

    it('should initialize database correctly', () => {
        expect(fs.existsSync(dbPath)).to.be.true;
    });

    it('should add log and retrieve it', () => {
        const log: TimeLog = {
            workspace: 'test-workspace',
            project: 'test-project',
            fileType: 'typescript',
            startTime: Date.now() - 1000,
            duration: 1,
            timestamp: Date.now()
        };

        storage.addLog(log);

        const logs = storage.getAllLogs();
        expect(logs).to.have.lengthOf(1);
        expect(logs[0].workspace).to.equal(log.workspace);
        expect(logs[0].project).to.equal(log.project);
        expect(logs[0].duration).to.equal(log.duration);
    });

    it('should calculate daily summary', () => {
        const now = Date.now();
        const logs: TimeLog[] = [
            {
                workspace: 'ws', project: 'p1', fileType: 'ts',
                startTime: now - 3600000, duration: 60, timestamp: now
            },
            {
                workspace: 'ws', project: 'p1', fileType: 'ts',
                startTime: now - 7200000, duration: 30, timestamp: now
            }
        ];

        logs.forEach(log => storage.addLog(log));

        const summary = storage.getDailySummary(7);
        expect(summary).to.have.lengthOf(1);
        expect(summary[0].totalDuration).to.equal(90);
    });

    it('should calculate project summary', () => {
        const now = Date.now();
        const logs: TimeLog[] = [
            {
                workspace: 'ws', project: 'p1', fileType: 'ts',
                startTime: now, duration: 60, timestamp: now
            },
            {
                workspace: 'ws', project: 'p2', fileType: 'ts',
                startTime: now, duration: 30, timestamp: now
            },
            {
                workspace: 'ws', project: 'p1', fileType: 'ts',
                startTime: now, duration: 20, timestamp: now
            }
        ];

        logs.forEach(log => storage.addLog(log));

        const summary = storage.getProjectSummary(7);
        expect(summary).to.have.lengthOf(2);

        const p1 = summary.find(s => s.project === 'p1');
        const p2 = summary.find(s => s.project === 'p2');

        expect(p1).to.exist;
        expect(p1?.totalDuration).to.equal(80);
        expect(p2).to.exist;
        expect(p2?.totalDuration).to.equal(30);
    });
});
