import { sha256, bufferToHex } from './utils';
import { Proof } from './types';

/**
 * Merkle Tree implementation using SHA-256 and Web Crypto API.
 */
export class MerkleTree {
  private leaves: Uint8Array[];
  private layers: Uint8Array[][] = [];
  private root: Uint8Array | null = null;
  private isBuilt = false;

  /**
   * Creates a new MerkleTree instance.
   * @param leaves The leaf data (raw data, not hashed).
   */
  constructor(leaves: Uint8Array[]) {
    this.leaves = leaves;
  }

  /**
   * Builds the Merkle Tree.
   * must be called before accessing root or proofs.
   */
  async build(): Promise<void> {
    this.layers = [];
    this.root = null;

    if (this.leaves.length === 0) {
      this.isBuilt = true;
      return;
    }

    // Layer 0 is the hashes of the leaves
    let currentLayer = await Promise.all(this.leaves.map(leaf => sha256(leaf)));
    this.layers.push(currentLayer);

    while (currentLayer.length > 1) {
      const nextLayer: Uint8Array[] = [];
      for (let i = 0; i < currentLayer.length; i += 2) {
        const left = currentLayer[i];
        // Duplicate the last node if the number of nodes is odd
        const right = i + 1 < currentLayer.length ? currentLayer[i + 1] : left;

        const combined = new Uint8Array(left.length + right.length);
        combined.set(left);
        combined.set(right, left.length);

        nextLayer.push(await sha256(combined));
      }
      this.layers.push(nextLayer);
      currentLayer = nextLayer;
    }

    this.root = currentLayer[0];
    this.isBuilt = true;
  }

  /**
   * Returns the Merkle Root.
   * @returns The root hash as Uint8Array.
   * @throws Error if the tree is not built.
   */
  getRoot(): Uint8Array {
    if (!this.isBuilt) throw new Error('Tree not built');
    if (!this.root) return new Uint8Array(0); // Empty tree
    return this.root;
  }

  /**
   * Returns the Merkle Root as a hex string.
   * @returns The root hash as a hex string.
   * @throws Error if the tree is not built.
   */
  getRootHex(): string {
    return bufferToHex(this.getRoot());
  }

  /**
   * Generates an inclusion proof for the leaf at the given index.
   * @param index The index of the leaf.
   * @returns The proof as an array of ProofStep.
   * @throws Error if the tree is not built or index is out of bounds.
   */
  getProof(index: number): Proof {
    if (!this.isBuilt) throw new Error('Tree not built');
    if (index < 0 || index >= this.leaves.length) throw new Error('Index out of bounds');

    const proof: Proof = [];
    let layerIndex = 0;
    let currentIndex = index;

    // Iterate up to the root (exclusive)
    while (layerIndex < this.layers.length - 1) {
      const layer = this.layers[layerIndex];
      const isRightNode = currentIndex % 2 === 1;
      const pairIndex = isRightNode ? currentIndex - 1 : currentIndex + 1;

      if (pairIndex < layer.length) {
        proof.push({
          position: isRightNode ? 'left' : 'right',
          data: layer[pairIndex],
        });
      } else {
        // If pairIndex is out of bounds, it means currentIndex is the last node in an odd-sized layer.
        // It was duplicated to form the parent. So its sibling is effectively itself.
        proof.push({
          position: 'right',
          data: layer[currentIndex],
        });
      }

      currentIndex = Math.floor(currentIndex / 2);
      layerIndex++;
    }

    return proof;
  }

  /**
   * Verifies an inclusion proof.
   * @param proof The inclusion proof.
   * @param targetHash The hash of the leaf to verify.
   * @param root The Merkle Root.
   * @returns True if the proof is valid, false otherwise.
   */
  static async verify(proof: Proof, targetHash: Uint8Array, root: Uint8Array): Promise<boolean> {
    let currentHash = targetHash;

    for (const step of proof) {
      const combined = new Uint8Array(currentHash.length + step.data.length);
      if (step.position === 'left') {
        combined.set(step.data);
        combined.set(currentHash, step.data.length);
      } else {
        combined.set(currentHash);
        combined.set(step.data, currentHash.length);
      }
      currentHash = await sha256(combined);
    }

    return MerkleTree.compare(currentHash, root);
  }

  /**
   * Helper to compare two Uint8Arrays.
   */
  private static compare(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
}
