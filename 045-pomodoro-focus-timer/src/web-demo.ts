import { PomodoroTimer } from './timer';

document.addEventListener('DOMContentLoaded', () => {
    const timer = new PomodoroTimer();
    const timerDisplay = document.getElementById('timer-display')!;
    const statusDisplay = document.getElementById('status-display')!;
    const startBtn = document.getElementById('start-btn')!;
    const pauseBtn = document.getElementById('pause-btn')!;
    const resetBtn = document.getElementById('reset-btn')!;

    const updateDisplay = () => {
        const timeLeft = timer.getTimeLeft();
        const minutes = Math.floor(timeLeft / 60000);
        const seconds = Math.floor((timeLeft % 60000) / 1000);
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        timerDisplay.textContent = timeString;
        const stateText = timer.getIsRunning() ? ' (Running)' : ' (Paused)';
        statusDisplay.textContent = timer.getState() + stateText;

        if (timer.getState() === 'FOCUS') {
            statusDisplay.style.color = '#7289da';
        } else {
            statusDisplay.style.color = '#43b581';
        }
    };

    timer.onTick = () => {
        updateDisplay();
    };

    timer.onComplete = () => {
        alert('Timer Complete!');
        if (timer.getState() === 'FOCUS') {
            timer.setState('SHORT_BREAK');
            timer.setDuration(5);
        } else {
            timer.setState('FOCUS');
            timer.setDuration(25);
        }
        updateDisplay();
    };

    startBtn.addEventListener('click', () => {
        timer.start();
        updateDisplay();
    });

    pauseBtn.addEventListener('click', () => {
        timer.pause();
        updateDisplay();
    });

    resetBtn.addEventListener('click', () => {
        timer.reset();
        updateDisplay();
    });

    updateDisplay();
});
