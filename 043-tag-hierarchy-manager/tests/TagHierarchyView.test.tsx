import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TagHierarchyView } from '../src/ui/TagHierarchyView';
import { TagService } from '../src/core/TagService';
import { vi, describe, it, expect } from 'vitest';

// Mock confirm since jsdom doesn't implement it fully interactively
window.confirm = vi.fn(() => true);
window.alert = vi.fn();

const mockService = {
  getTags: vi.fn(),
  renameTag: vi.fn(),
  deleteTag: vi.fn(),
  openTag: vi.fn(),
} as unknown as TagService;

describe('TagHierarchyView', () => {
  it('renders tags correctly', async () => {
    mockService.getTags = vi.fn().mockResolvedValue(['#tag1', '#tag2/child']);

    render(<TagHierarchyView service={mockService} />);

    await waitFor(() => {
      expect(screen.getByText(/tag1/)).toBeInTheDocument();
      expect(screen.getByText(/tag2/)).toBeInTheDocument();
      expect(screen.getByText(/child/)).toBeInTheDocument();
    });
  });

  it('handles rename interaction', async () => {
    mockService.getTags = vi.fn().mockResolvedValue(['#tag1']);
    mockService.renameTag = vi.fn().mockResolvedValue(undefined);

    render(<TagHierarchyView service={mockService} />);

    await waitFor(() => expect(screen.getByText(/tag1/)).toBeInTheDocument());

    // Double click to edit
    const tagElement = screen.getByText(/tag1/);
    fireEvent.doubleClick(tagElement);

    const input = screen.getByDisplayValue('tag1');
    fireEvent.change(input, { target: { value: 'tagRenamed' } });
    fireEvent.blur(input);

    await waitFor(() => {
      expect(mockService.renameTag).toHaveBeenCalledWith('#tag1', '#tagRenamed');
    });
  });
});
