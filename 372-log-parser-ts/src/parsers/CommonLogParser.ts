import { RegexLogParser } from './RegexLogParser';
import { LogEntry } from '../types';

export class CommonLogParser extends RegexLogParser {
  constructor() {
    // Regex for Common Log Format:
    // %h %l %u %t "%r" %>s %b
    // remote_addr - remote_user [time_local] "request" status body_bytes_sent
    const pattern = /^(\S+) \S+ (\S+) \[([^\]]+)\] "([^"]+)" (\d{3}) (\S+)/;
    const fields = [
      'remote_addr',
      'remote_user',
      'time_local',
      'request',
      'status',
      'body_bytes_sent',
    ];

    const transform = (entry: LogEntry): LogEntry => {
      if (entry.status) entry.status = parseInt(entry.status as string, 10);
      if (entry.body_bytes_sent && entry.body_bytes_sent !== '-') {
        entry.body_bytes_sent = parseInt(entry.body_bytes_sent as string, 10);
      } else if (entry.body_bytes_sent === '-') {
        entry.body_bytes_sent = 0;
      }
      return entry;
    };

    super(pattern, fields, transform);
  }
}
