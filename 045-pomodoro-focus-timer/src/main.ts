import { Plugin, TFile, Notice } from 'obsidian';
import { PomodoroTimer } from './timer';
import { StreakTracker, SessionLog } from './store';
import moment from 'moment';

interface PomodoroData {
    sessions: SessionLog[];
}

const DEFAULT_DATA: PomodoroData = {
    sessions: []
};

export default class PomodoroPlugin extends Plugin {
    timer!: PomodoroTimer;
    streakTracker!: StreakTracker;
    statusBarItem!: HTMLElement;
    data!: PomodoroData;

    async onload() {
        console.log('Loading Pomodoro Timer Plugin');

        await this.loadSettings();

        this.timer = new PomodoroTimer();
        // streakTracker is initialized in loadSettings

        this.statusBarItem = this.addStatusBarItem();
        this.updateStatusBar();

        this.registerInterval(
            window.setInterval(() => {
                // This is redundant if timer uses its own interval, but ensures UI sync if needed
            }, 1000)
        );

        this.timer.onTick = (_timeLeft) => {
            this.updateStatusBar();
        };

        this.timer.onComplete = async () => {
            new Notice('Pomodoro Timer Completed!');
            await this.logSession();

            // Auto-transition logic
            if (this.timer.getState() === 'FOCUS') {
                this.timer.setState('SHORT_BREAK');
                this.timer.setDuration(5);
                new Notice('Time for a break!');
            } else {
                this.timer.setState('FOCUS');
                this.timer.setDuration(25);
                new Notice('Back to work!');
            }
            this.updateStatusBar();
        };

        this.addCommand({
            id: 'start-timer',
            name: 'Start Timer',
            callback: () => {
                this.timer.start();
                this.updateStatusBar();
            }
        });

        this.addCommand({
            id: 'pause-timer',
            name: 'Pause Timer',
            callback: () => {
                this.timer.pause();
                this.updateStatusBar();
            }
        });

        this.addCommand({
            id: 'reset-timer',
            name: 'Reset Timer',
            callback: () => {
                this.timer.reset();
                this.updateStatusBar();
            }
        });

        // Click to toggle
        this.statusBarItem.addClass('mod-clickable');
        this.statusBarItem.addEventListener('click', () => {
             if (this.timer.getIsRunning()) {
                 this.timer.pause();
             } else {
                 this.timer.start();
             }
             this.updateStatusBar();
        });
    }

    async onunload() {
        this.timer.pause();
        console.log('Unloading Pomodoro Timer Plugin');
    }

    updateStatusBar() {
        const minutes = Math.floor(this.timer.getTimeLeft() / 60000);
        const seconds = Math.floor((this.timer.getTimeLeft() % 60000) / 1000);
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        let icon = '🍅';
        if (this.timer.getState() === 'SHORT_BREAK') icon = '☕';
        if (this.timer.getState() === 'LONG_BREAK') icon = '🛌';

        const stateText = this.timer.getIsRunning() ? '' : ' (Paused)';

        this.statusBarItem.setText(`${icon} ${timeString}${stateText}`);
    }

    async loadSettings() {
        this.data = Object.assign({}, DEFAULT_DATA, await this.loadData());
        this.streakTracker = new StreakTracker(this.data.sessions);
    }

    async saveSettings() {
        this.data.sessions = this.streakTracker.getSessions();
        await this.saveData(this.data);
    }

    async logSession() {
        const state = this.timer.getState();
        const duration = state === 'FOCUS' ? 25 : (state === 'SHORT_BREAK' ? 5 : 15);

        // Context
        const activeFile = this.app.workspace.getActiveFile();
        const contextPath = activeFile ? activeFile.path : 'No active file';

        const log: SessionLog = {
            startTime: Date.now() - (duration * 60 * 1000),
            endTime: Date.now(),
            duration: duration,
            context: contextPath,
            type: state
        };

        this.streakTracker.addSession(log);
        await this.saveSettings();

        // Append to Daily Note
        const dateStr = moment().format('YYYY-MM-DD');
        const fileName = `${dateStr}.md`;
        // Try to find file in root or Daily Notes folder (simplified)
        // In real plugin, we would check settings for Daily Notes folder

        let file = this.app.vault.getAbstractFileByPath(fileName);
        if (!file && this.app.vault.getAbstractFileByPath(`Daily Notes/${fileName}`)) {
             file = this.app.vault.getAbstractFileByPath(`Daily Notes/${fileName}`);
        }

        if (file instanceof TFile) {
            const link = activeFile ? `[[${activeFile.basename}]]` : 'No context';
            const logLine = `\n- [x] ${moment().format('HH:mm')} **${state}** (${duration}m) - ${link}`;
            await this.app.vault.append(file, logLine);
            new Notice(`Logged to ${file.basename}`);
        } else {
            // Could create file if not exists, but for safety in this demo we just notify
            console.log('Daily note not found, skipping file log');
        }

        // Show streak
        const streak = this.streakTracker.calculateStreak();
        if (state === 'FOCUS') {
             new Notice(`Current Focus Streak: ${streak} days`);
        }
    }
}
