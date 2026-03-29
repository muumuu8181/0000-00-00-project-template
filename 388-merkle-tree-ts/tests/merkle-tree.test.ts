import { describe, it, expect } from 'vitest';
import { MerkleTree } from '../src/merkle-tree';
import { sha256, stringToBuffer, bufferToHex } from '../src/utils';

// Helper to create buffers from strings
const toBuf = stringToBuffer;

describe('MerkleTree', () => {
  it('should handle empty tree', async () => {
    const tree = new MerkleTree([]);
    await tree.build();
    const root = tree.getRoot();
    expect(root.length).toBe(0);
  });

  it('should handle single leaf', async () => {
    const data = [toBuf('a')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();

    const expectedRoot = await sha256(data[0]);
    expect(bufferToHex(root)).toBe(bufferToHex(expectedRoot));

    const proof = tree.getProof(0);
    expect(proof.length).toBe(0);

    const isValid = await MerkleTree.verify(proof, expectedRoot, root);
    expect(isValid).toBe(true);
  });

  it('should handle two leaves (even)', async () => {
    const data = [toBuf('a'), toBuf('b')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();

    const hA = await sha256(data[0]);
    const hB = await sha256(data[1]);

    const combined = new Uint8Array(hA.length + hB.length);
    combined.set(hA);
    combined.set(hB, hA.length);
    const expectedRoot = await sha256(combined);

    expect(bufferToHex(root)).toBe(bufferToHex(expectedRoot));

    // Verify proof for A
    const proofA = tree.getProof(0);
    expect(proofA.length).toBe(1);
    expect(proofA[0].position).toBe('right');
    expect(bufferToHex(proofA[0].data)).toBe(bufferToHex(hB));

    const isValidA = await MerkleTree.verify(proofA, hA, root);
    expect(isValidA).toBe(true);

    // Verify proof for B
    const proofB = tree.getProof(1);
    expect(proofB.length).toBe(1);
    expect(proofB[0].position).toBe('left');
    expect(bufferToHex(proofB[0].data)).toBe(bufferToHex(hA));

    const isValidB = await MerkleTree.verify(proofB, hB, root);
    expect(isValidB).toBe(true);
  });

  it('should handle three leaves (odd)', async () => {
    const data = [toBuf('a'), toBuf('b'), toBuf('c')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();

    const hA = await sha256(data[0]);
    const hB = await sha256(data[1]);
    const hC = await sha256(data[2]);

    // Level 1
    const combinedAB = new Uint8Array(hA.length + hB.length);
    combinedAB.set(hA);
    combinedAB.set(hB, hA.length);
    const hAB = await sha256(combinedAB);

    const combinedCC = new Uint8Array(hC.length + hC.length);
    combinedCC.set(hC);
    combinedCC.set(hC, hC.length);
    const hCC = await sha256(combinedCC);

    // Level 2 (Root)
    const combinedRoot = new Uint8Array(hAB.length + hCC.length);
    combinedRoot.set(hAB);
    combinedRoot.set(hCC, hAB.length);
    const expectedRoot = await sha256(combinedRoot);

    expect(bufferToHex(root)).toBe(bufferToHex(expectedRoot));

    // Verify proof for C
    const proofC = tree.getProof(2);
    // Path:
    // 1. Sibling is C (itself duplicated). Position 'right'.
    // 2. Sibling is AB. Position 'left'.
    expect(proofC.length).toBe(2);
    expect(proofC[0].position).toBe('right');
    expect(bufferToHex(proofC[0].data)).toBe(bufferToHex(hC));
    expect(proofC[1].position).toBe('left');
    expect(bufferToHex(proofC[1].data)).toBe(bufferToHex(hAB));

    const isValidC = await MerkleTree.verify(proofC, hC, root);
    expect(isValidC).toBe(true);
  });

  it('should handle 7 leaves (odd complex)', async () => {
    // 7 leaves ->
    // L0: 0,1,2,3,4,5,6
    // L1: (01), (23), (45), (66)
    // L2: (0123), (4566)
    // L3: Root

    const data = Array.from({ length: 7 }, (_, i) => toBuf(`leaf${i}`));
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();

    for (let i = 0; i < 7; i++) {
        const leafHash = await sha256(data[i]);
        const proof = tree.getProof(i);
        const isValid = await MerkleTree.verify(proof, leafHash, root);
        expect(isValid).toBe(true);
    }
  });

  it('should fail verification for invalid proof', async () => {
    const data = [toBuf('a'), toBuf('b')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();
    const hA = await sha256(data[0]);

    const proof = tree.getProof(0);

    // Modify proof data
    proof[0].data[0] ^= 0xff;
    const isValid = await MerkleTree.verify(proof, hA, root);
    expect(isValid).toBe(false);
  });

  it('should fail verification for wrong root', async () => {
    const data = [toBuf('a'), toBuf('b')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();
    const hA = await sha256(data[0]);
    const proof = tree.getProof(0);

    const wrongRoot = new Uint8Array(root);
    wrongRoot[0] ^= 0xff;

    const isValid = await MerkleTree.verify(proof, hA, wrongRoot);
    expect(isValid).toBe(false);
  });

  it('should fail verification for wrong leaf', async () => {
    const data = [toBuf('a'), toBuf('b')];
    const tree = new MerkleTree(data);
    await tree.build();
    const root = tree.getRoot();
    const hB = await sha256(data[1]); // correct leaf is A (index 0)
    const proof = tree.getProof(0);

    const isValid = await MerkleTree.verify(proof, hB, root);
    expect(isValid).toBe(false);
  });

  it('should throw error if accessing before build', () => {
    const tree = new MerkleTree([toBuf('a')]);
    expect(() => tree.getRoot()).toThrow('Tree not built');
    expect(() => tree.getProof(0)).toThrow('Tree not built');
  });

  it('should throw error for out of bounds index', async () => {
    const tree = new MerkleTree([toBuf('a')]);
    await tree.build();
    expect(() => tree.getProof(-1)).toThrow('Index out of bounds');
    expect(() => tree.getProof(1)).toThrow('Index out of bounds');
  });
});
