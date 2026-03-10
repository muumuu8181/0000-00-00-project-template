import { describe, it, expect } from 'vitest';
import { JsonLogParser, RegexLogParser, CommonLogParser, CombinedLogParser } from '../src';

describe('JsonLogParser', () => {
  const parser = new JsonLogParser();

  it('should parse valid JSON', () => {
    const line = '{"level":"info","msg":"hello","ts":123}';
    const entry = parser.parse(line);
    expect(entry).toEqual({ level: 'info', msg: 'hello', ts: 123 });
  });

  it('should return null for invalid JSON', () => {
    const line = '{invalid json}';
    const entry = parser.parse(line);
    expect(entry).toBeNull();
  });

  it('should return null for empty string', () => {
    const entry = parser.parse('');
    expect(entry).toBeNull();
  });
});

describe('RegexLogParser', () => {
  it('should parse with named groups', () => {
    const parser = new RegexLogParser(/^(?<key>\w+)=(?<value>\d+)$/);
    const line = 'count=42';
    const entry = parser.parse(line);
    expect(entry).toEqual({ key: 'count', value: '42' });
  });

  it('should parse with positional fields', () => {
    const parser = new RegexLogParser(/^(\w+)=(\d+)$/, ['key', 'value']);
    const line = 'count=42';
    const entry = parser.parse(line);
    expect(entry).toEqual({ key: 'count', value: '42' });
  });

  it('should return null for non-matching line', () => {
    const parser = new RegexLogParser(/^(\w+)=(\d+)$/, ['key', 'value']);
    const line = 'invalid format';
    const entry = parser.parse(line);
    expect(entry).toBeNull();
  });
});

describe('CommonLogParser', () => {
  const parser = new CommonLogParser();

  it('should parse a standard Apache common log line', () => {
    const line = '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326';
    const entry = parser.parse(line);
    expect(entry).toEqual({
      remote_addr: '127.0.0.1',
      remote_user: 'frank',
      time_local: '10/Oct/2000:13:55:36 -0700',
      request: 'GET /apache_pb.gif HTTP/1.0',
      status: 200,
      body_bytes_sent: 2326,
    });
  });

  it('should handle "-" for body_bytes_sent as 0', () => {
    const line = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET / HTTP/1.0" 304 -';
    const entry = parser.parse(line);
    expect(entry).toEqual({
      remote_addr: '127.0.0.1',
      remote_user: '-',
      time_local: '10/Oct/2000:13:55:36 -0700',
      request: 'GET / HTTP/1.0',
      status: 304,
      body_bytes_sent: 0,
    });
  });
});

describe('CombinedLogParser', () => {
  const parser = new CombinedLogParser();

  it('should parse a standard Apache combined log line', () => {
    const line = '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"';
    const entry = parser.parse(line);
    expect(entry).toEqual({
      remote_addr: '127.0.0.1',
      remote_user: 'frank',
      time_local: '10/Oct/2000:13:55:36 -0700',
      request: 'GET /apache_pb.gif HTTP/1.0',
      status: 200,
      body_bytes_sent: 2326,
      http_referer: 'http://www.example.com/start.html',
      http_user_agent: 'Mozilla/4.08 [en] (Win98; I ;Nav)',
    });
  });

  it('should parse with empty referer and user agent', () => {
    const line = '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET / HTTP/1.0" 200 123 "" ""';
    const entry = parser.parse(line);
    expect(entry).toEqual({
      remote_addr: '127.0.0.1',
      remote_user: '-',
      time_local: '10/Oct/2000:13:55:36 -0700',
      request: 'GET / HTTP/1.0',
      status: 200,
      body_bytes_sent: 123,
      http_referer: '',
      http_user_agent: '',
    });
  });
});
