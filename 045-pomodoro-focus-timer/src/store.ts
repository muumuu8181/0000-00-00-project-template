import moment from 'moment';

export interface SessionLog {
  startTime: number;
  endTime: number;
  duration: number; // in minutes
  context: string; // active note path
  type: 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK';
}

export class StreakTracker {
  private sessions: SessionLog[] = [];

  constructor(initialSessions: SessionLog[] = []) {
    this.sessions = initialSessions;
  }

  public addSession(session: SessionLog) {
    this.sessions.push(session);
  }

  public getSessions(): SessionLog[] {
    return this.sessions;
  }

  public calculateStreak(): number {
    const focusSessions = this.sessions.filter(s => s.type === 'FOCUS');
    if (focusSessions.length === 0) return 0;

    // Use a Set to store unique dates (YYYY-MM-DD)
    const distinctDates = new Set<string>();
    focusSessions.forEach(s => {
      distinctDates.add(moment(s.startTime).format('YYYY-MM-DD'));
    });

    const sortedDates = Array.from(distinctDates).sort().reverse();
    if (sortedDates.length === 0) return 0;

    const today = moment().format('YYYY-MM-DD');
    const yesterday = moment().subtract(1, 'days').format('YYYY-MM-DD');
    const mostRecentDate = sortedDates[0];

    // If the most recent session wasn't today or yesterday, the streak is broken (0).
    if (mostRecentDate !== today && mostRecentDate !== yesterday) {
      return 0;
    }

    let streak = 1;
    let lastDate = moment(mostRecentDate);

    for (let i = 1; i < sortedDates.length; i++) {
      const currentDate = moment(sortedDates[i]);
      // Check if consecutive day
      if (lastDate.clone().subtract(1, 'days').format('YYYY-MM-DD') === currentDate.format('YYYY-MM-DD')) {
        streak++;
        lastDate = currentDate;
      } else {
        break;
      }
    }

    return streak;
  }
}
