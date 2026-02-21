import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';

export interface TimeLog {
    id?: number;
    workspace: string;
    project: string;
    fileType: string;
    startTime: number;
    duration: number;
    timestamp: number;
}

export interface DailySummary {
    date: string;
    totalDuration: number;
}

export interface ProjectSummary {
    project: string;
    totalDuration: number;
}

export class Storage {
    private db: Database.Database;

    constructor(dbPath: string) {
        // Ensure the directory exists
        const dir = path.dirname(dbPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        try {
            this.db = new Database(dbPath);
            this.init();
        } catch (error) {
            console.error('Failed to initialize database:', error);
            throw error;
        }
    }

    private init() {
        try {
            this.db.exec(`
                CREATE TABLE IF NOT EXISTS time_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    workspace TEXT NOT NULL,
                    project TEXT NOT NULL,
                    file_type TEXT NOT NULL,
                    start_time INTEGER NOT NULL,
                    duration INTEGER NOT NULL,
                    timestamp INTEGER NOT NULL
                )
            `);
        } catch (error) {
            console.error('Failed to create tables:', error);
            throw error;
        }
    }

    public addLog(log: TimeLog): void {
        try {
            const stmt = this.db.prepare(`
                INSERT INTO time_logs (workspace, project, file_type, start_time, duration, timestamp)
                VALUES (@workspace, @project, @fileType, @startTime, @duration, @timestamp)
            `);
            stmt.run({
                workspace: log.workspace,
                project: log.project,
                fileType: log.fileType,
                startTime: log.startTime,
                duration: log.duration,
                timestamp: log.timestamp
            });
        } catch (error) {
            console.error('Failed to add log:', error);
            throw error;
        }
    }

    public getDailySummary(days = 7): DailySummary[] {
        try {
            const stmt = this.db.prepare(`
                SELECT
                    date(timestamp / 1000, 'unixepoch', 'localtime') as date,
                    SUM(duration) as totalDuration
                FROM time_logs
                WHERE timestamp >= ?
                GROUP BY date
                ORDER BY date ASC
            `);

            // Calculate timestamp for 'days' ago
            const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);

            const rows = stmt.all(cutoff) as { date: string, totalDuration: number }[];
            return rows;
        } catch (error) {
            console.error('Failed to get daily summary:', error);
            throw error;
        }
    }

    public getProjectSummary(days = 7): ProjectSummary[] {
        try {
             const stmt = this.db.prepare(`
                SELECT
                    project,
                    SUM(duration) as totalDuration
                FROM time_logs
                WHERE timestamp >= ?
                GROUP BY project
                ORDER BY totalDuration DESC
            `);

            const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);

            const rows = stmt.all(cutoff) as { project: string, totalDuration: number }[];
            return rows;
        } catch (error) {
            console.error('Failed to get project summary:', error);
            throw error;
        }
    }

    public getAllLogs(): TimeLog[] {
        try {
            const stmt = this.db.prepare('SELECT * FROM time_logs ORDER BY timestamp DESC');
            /* eslint-disable @typescript-eslint/naming-convention */
            const rows = stmt.all() as {
                id: number;
                workspace: string;
                project: string;
                file_type: string;
                start_time: number;
                duration: number;
                timestamp: number;
            }[];
            /* eslint-enable @typescript-eslint/naming-convention */
            return rows.map(row => ({
                id: row.id,
                workspace: row.workspace,
                project: row.project,
                fileType: row.file_type,
                startTime: row.start_time,
                duration: row.duration,
                timestamp: row.timestamp
            }));
        } catch (error) {
            console.error('Failed to get all logs:', error);
            throw error;
        }
    }

    public close() {
        this.db.close();
    }
}
