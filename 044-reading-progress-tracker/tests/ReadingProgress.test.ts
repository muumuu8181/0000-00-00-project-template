import { describe, it, expect } from 'vitest';
import { ReadingProgress } from '../src/ReadingProgress';

describe('ReadingProgress', () => {
  it('should calculate progress percentage correctly', () => {
    const data = { total_pages: 100, current_page: 50 };
    const result = ReadingProgress.calculate(data);
    expect(result).not.toBeNull();
    expect(result?.percentage).toBe(50);
    expect(result?.status).toBe('reading');
  });

  it('should handle string inputs for pages', () => {
    const data = { total_pages: '200', current_page: '100' };
    const result = ReadingProgress.calculate(data);
    expect(result?.percentage).toBe(50);
    expect(result?.totalPages).toBe(200);
    expect(result?.currentPage).toBe(100);
  });

  it('should return null if total_pages is missing or invalid', () => {
    expect(ReadingProgress.calculate({ current_page: 10 })).toBeNull();
    expect(ReadingProgress.calculate({ total_pages: 0, current_page: 10 })).toBeNull();
    expect(ReadingProgress.calculate({ total_pages: -5, current_page: 10 })).toBeNull();
    expect(ReadingProgress.calculate({ total_pages: 'abc', current_page: 10 })).toBeNull();
  });

  it('should clamp current_page to valid range', () => {
    const overflow = ReadingProgress.calculate({ total_pages: 100, current_page: 150 });
    expect(overflow?.currentPage).toBe(100);
    expect(overflow?.percentage).toBe(100);

    const underflow = ReadingProgress.calculate({ total_pages: 100, current_page: -10 });
    expect(underflow?.currentPage).toBe(0);
    expect(underflow?.percentage).toBe(0);
  });

  it('should infer status correctly based on percentage', () => {
    const notStarted = ReadingProgress.calculate({ total_pages: 100, current_page: 0 });
    expect(notStarted?.status).toBe('not-started');

    const completed = ReadingProgress.calculate({ total_pages: 100, current_page: 100 });
    expect(completed?.status).toBe('completed');
  });

  it('should respect explicit status overrides', () => {
    const explicitDone = ReadingProgress.calculate({
        total_pages: 100,
        current_page: 50,
        status: 'completed'
    });
    expect(explicitDone?.status).toBe('completed');

    const explicitTodo = ReadingProgress.calculate({
        total_pages: 100,
        current_page: 50,
        status: 'not-started'
    });
    expect(explicitTodo?.status).toBe('not-started');
  });

  it('should handle missing current_page as 0', () => {
    const result = ReadingProgress.calculate({ total_pages: 100 });
    expect(result?.currentPage).toBe(0);
    expect(result?.percentage).toBe(0);
    expect(result?.status).toBe('not-started');
  });
});
