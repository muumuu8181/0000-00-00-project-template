# Merkle Tree in TypeScript

A lightweight, zero-dependency (except for standard Web Crypto API) Merkle Tree implementation in TypeScript.

## Features

- Uses SHA-256 for hashing via standard `crypto.subtle` API.
- Supports building trees from raw leaf data (`Uint8Array`).
- Handles odd numbers of leaves by duplicating the last node.
- Generates and verifies inclusion proofs.
- Fully typed with TypeScript.

## Installation

```bash
npm install 388-merkle-tree-ts
```

## Usage

### Basic Example

```typescript
import { MerkleTree, stringToBuffer, bufferToHex } from '388-merkle-tree-ts';

async function main() {
  const data = ['a', 'b', 'c'].map(stringToBuffer);

  // Create and build tree
  const tree = new MerkleTree(data);
  await tree.build();

  // Get Root
  const root = tree.getRoot();
  console.log('Root:', bufferToHex(root));

  // Generate Proof for 'c' (index 2)
  const proof = tree.getProof(2);

  // Verify Proof
  const targetHash = await sha256(data[2]);
  const isValid = await MerkleTree.verify(proof, targetHash, root);
  console.log('Verified:', isValid); // true
}
```

## API

### `MerkleTree`

#### `constructor(leaves: Uint8Array[])`
Initializes the tree with the given leaf data.

#### `async build(): Promise<void>`
Computes the hashes and builds the tree. Must be called before accessing root or proofs.

#### `getRoot(): Uint8Array`
Returns the Merkle Root as a `Uint8Array`. Throws if tree is not built.

#### `getRootHex(): string`
Returns the Merkle Root as a hex string.

#### `getProof(index: number): Proof`
Returns the inclusion proof for the leaf at the given index.
`Proof` is an array of `{ position: 'left' | 'right', data: Uint8Array }`.

#### `static async verify(proof: Proof, targetHash: Uint8Array, root: Uint8Array): Promise<boolean>`
Verifies that `targetHash` is included in the tree with the given `root` using the `proof`.

## License

MIT
