export interface ProofStep {
  position: 'left' | 'right';
  data: Uint8Array;
}

export type Proof = ProofStep[];
