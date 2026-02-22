import { describe, it, expect } from 'vitest';
import { Readable } from 'stream';
import { LogProcessor, JsonLogParser } from '../src';

describe('LogProcessor', () => {
  const jsonParser = new JsonLogParser();

  it('should collect entries from a stream', async () => {
    const data = [
      '{"id":1, "msg":"one"}',
      '{"id":2, "msg":"two"}',
      '{"id":3, "msg":"three"}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    const results = await processor.collect();
    expect(results).toHaveLength(3);
    expect(results[0]).toEqual({ id: 1, msg: 'one' });
    expect(results[2]).toEqual({ id: 3, msg: 'three' });
  });

  it('should filter entries', async () => {
    const data = [
      '{"id":1, "level":"info"}',
      '{"id":2, "level":"error"}',
      '{"id":3, "level":"info"}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    processor.filter((entry) => entry.level === 'error');

    const results = await processor.collect();
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(2);
  });

  it('should map entries', async () => {
    const data = [
      '{"val":10}',
      '{"val":20}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    processor.map((entry) => ({ ...entry, val: (entry.val as number) * 2 }));

    const results = await processor.collect();
    expect(results[0].val).toBe(20);
    expect(results[1].val).toBe(40);
  });

  it('should aggregate entries', async () => {
    const data = [
      '{"val":10}',
      '{"val":20}',
      '{"val":30}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    const sum = await processor.aggregate<number>((acc, entry) => acc + (entry.val as number), 0);
    expect(sum).toBe(60);
  });

  it('should chain filter, map and aggregate', async () => {
    const data = [
      '{"val":10, "keep":true}',
      '{"val":20, "keep":false}',
      '{"val":30, "keep":true}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    const result = await processor
      .filter((e) => e.keep === true)
      .map((e) => ({ ...e, val: (e.val as number) * 2 }))
      .aggregate<number>((acc, e) => acc + (e.val as number), 0);

    // 10*2 + 30*2 = 20 + 60 = 80
    expect(result).toBe(80);
  });

  it('should handle empty lines and invalid lines gracefully', async () => {
    const data = [
      '{"id":1}',
      '',
      '{invalid}',
      '{"id":2}',
    ].join('\n');
    const stream = Readable.from(data);
    const processor = new LogProcessor(stream, jsonParser);

    const results = await processor.collect();
    expect(results).toHaveLength(2);
    expect(results[0].id).toBe(1);
    expect(results[1].id).toBe(2);
  });
});
