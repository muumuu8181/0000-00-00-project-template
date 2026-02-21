import { describe, it, expect } from 'vitest';
import { TagTree } from '../src/core/TagTree';

describe('TagTree', () => {
  it('builds a tree from a list of tags', () => {
    const tags = ['#a', '#a/b', '#c'];
    const tree = new TagTree(tags);

    expect(tree.root.children).toHaveLength(2); // a, c
    const nodeA = tree.getNode('#a');
    expect(nodeA).not.toBeNull();
    expect(nodeA!.children).toHaveLength(1); // b
    expect(nodeA!.children[0].name).toBe('b');

    const nodeC = tree.getNode('#c');
    expect(nodeC).not.toBeNull();
    expect(nodeC!.children).toHaveLength(0);
  });

  it('handles nested tags without explicit parent tags', () => {
    const tags = ['#x/y/z'];
    const tree = new TagTree(tags);

    // Should create x -> y -> z
    expect(tree.root.children).toHaveLength(1); // x
    const nodeX = tree.getNode('#x');
    expect(nodeX).not.toBeNull();
    expect(nodeX!.children).toHaveLength(1); // y

    const nodeY = tree.getNode('#x/y');
    expect(nodeY).not.toBeNull();
    expect(nodeY!.children).toHaveLength(1); // z

    const nodeZ = tree.getNode('#x/y/z');
    expect(nodeZ).not.toBeNull();
  });

  it('calculates rename map correctly', () => {
    const tags = ['#a', '#a/b', '#a/b/c'];
    const tree = new TagTree(tags);

    // Rename #a to #x
    const changes = tree.getRenameMap('#a', 'x');

    expect(changes.size).toBe(3);
    expect(changes.get('#a')).toBe('#x');
    expect(changes.get('#a/b')).toBe('#x/b');
    expect(changes.get('#a/b/c')).toBe('#x/b/c');
  });

  it('calculates move map correctly (reparenting)', () => {
    const tags = ['#parent', '#child', '#child/grandchild'];
    const tree = new TagTree(tags);

    // Move #child to #parent
    const changes = tree.getMoveMap('#child', '#parent');

    expect(changes.size).toBe(2);
    expect(changes.get('#child')).toBe('#parent/child');
    expect(changes.get('#child/grandchild')).toBe('#parent/child/grandchild');
  });

  it('prevents invalid moves (cycles)', () => {
    const tags = ['#a', '#a/b'];
    const tree = new TagTree(tags);

    // Try to move #a into #a/b
    const changes = tree.getMoveMap('#a', '#a/b');

    expect(changes.size).toBe(0);
  });

  it('handles moving to root', () => {
    const tags = ['#a/b'];
    const tree = new TagTree(tags);

    // Move #a/b to root
    const changes = tree.getMoveMap('#a/b', '');

    expect(changes.size).toBe(1);
    expect(changes.get('#a/b')).toBe('#b');
  });
});
