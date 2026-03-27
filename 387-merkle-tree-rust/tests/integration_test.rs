use merkle_tree::{MerkleTree, error::MerkleError};

#[test]
fn test_empty_tree() {
    let leaves: Vec<Vec<u8>> = vec![];
    let tree = MerkleTree::new(&leaves);
    assert_eq!(tree.err(), Some(MerkleError::EmptyTree));
}

#[test]
fn test_single_leaf() {
    let leaves = vec![b"leaf1".to_vec()];
    let tree = MerkleTree::new(&leaves).unwrap();
    let root = tree.root().unwrap();

    // Root should be hash of leaf (prefixed)
    let expected_root = MerkleTree::hash_leaf(b"leaf1");
    assert_eq!(root, expected_root);

    // Proof
    let proof = tree.prove(0).unwrap();
    assert!(proof.verify(&root, b"leaf1"));
    assert_eq!(proof.siblings.len(), 0);
}

#[test]
fn test_two_leaves() {
    let leaves = vec![b"leaf1".to_vec(), b"leaf2".to_vec()];
    let tree = MerkleTree::new(&leaves).unwrap();
    let root = tree.root().unwrap();

    let h1 = MerkleTree::hash_leaf(b"leaf1");
    let h2 = MerkleTree::hash_leaf(b"leaf2");
    let expected_root = MerkleTree::hash_node(&h1, &h2);

    assert_eq!(root, expected_root);

    // Proof for leaf 1
    let proof1 = tree.prove(0).unwrap();
    assert!(proof1.verify(&root, b"leaf1"));
    assert_eq!(proof1.siblings[0], h2);

    // Proof for leaf 2
    let proof2 = tree.prove(1).unwrap();
    assert!(proof2.verify(&root, b"leaf2"));
    assert_eq!(proof2.siblings[0], h1);
}

#[test]
fn test_three_leaves_odd_handling() {
    // Tree:
    //       Root
    //      /    \
    //    N1      N2
    //   /  \    /  \
    //  L1  L2  L3  L3(dup)

    let leaves = vec![b"1".to_vec(), b"2".to_vec(), b"3".to_vec()];
    let tree = MerkleTree::new(&leaves).unwrap();
    let root = tree.root().unwrap();

    let h1 = MerkleTree::hash_leaf(b"1");
    let h2 = MerkleTree::hash_leaf(b"2");
    let h3 = MerkleTree::hash_leaf(b"3");

    let n1 = MerkleTree::hash_node(&h1, &h2);
    let n2 = MerkleTree::hash_node(&h3, &h3); // Duplicated
    let expected_root = MerkleTree::hash_node(&n1, &n2);

    assert_eq!(root, expected_root);

    // Proof for leaf 3
    let proof3 = tree.prove(2).unwrap();
    assert!(proof3.verify(&root, b"3"));
    // Siblings path: H(3) (dup), N1
    assert_eq!(proof3.siblings[0], h3);
    assert_eq!(proof3.siblings[1], n1);
}

#[test]
fn test_update() {
    let leaves = vec![b"1".to_vec(), b"2".to_vec(), b"3".to_vec(), b"4".to_vec()];
    let mut tree = MerkleTree::new(&leaves).unwrap();
    let initial_root = tree.root().unwrap();

    // Update leaf 2 (index 1) to "2_updated"
    tree.update(1, b"2_updated").unwrap();
    let new_root = tree.root().unwrap();

    assert_ne!(initial_root, new_root);

    // Verify proof for new value
    let proof = tree.prove(1).unwrap();
    assert!(proof.verify(&new_root, b"2_updated"));

    // Verify old value proof fails against new root
    let old_proof_simulated = proof.clone(); // same path structure
    assert!(!old_proof_simulated.verify(&new_root, b"2"));
}

#[test]
fn test_update_duplicated_node() {
    // 3 leaves. Update leaf 3.
    // L1, L2, L3.
    // Update L3 -> L3'.
    // N2 becomes H(L3', L3').
    // Root updates.

    let leaves = vec![b"1".to_vec(), b"2".to_vec(), b"3".to_vec()];
    let mut tree = MerkleTree::new(&leaves).unwrap();

    tree.update(2, b"3_new").unwrap();
    let root = tree.root().unwrap();

    // Manual calculation
    let h1 = MerkleTree::hash_leaf(b"1");
    let h2 = MerkleTree::hash_leaf(b"2");
    let h3_new = MerkleTree::hash_leaf(b"3_new");

    let n1 = MerkleTree::hash_node(&h1, &h2);
    let n2_new = MerkleTree::hash_node(&h3_new, &h3_new);
    let expected_root = MerkleTree::hash_node(&n1, &n2_new);

    assert_eq!(root, expected_root);

    let proof = tree.prove(2).unwrap();
    assert!(proof.verify(&root, b"3_new"));
}

#[test]
fn test_invalid_proofs() {
    let leaves = vec![b"a".to_vec(), b"b".to_vec()];
    let tree = MerkleTree::new(&leaves).unwrap();
    let root = tree.root().unwrap();
    let mut proof = tree.prove(0).unwrap();

    // 1. Wrong leaf
    assert!(!proof.verify(&root, b"wrong"));

    // 2. Wrong root
    let fake_root = vec![0u8; 32];
    assert!(!proof.verify(&fake_root, b"a"));

    // 3. Tampered sibling
    proof.siblings[0][0] ^= 0xFF; // flip bits
    assert!(!proof.verify(&root, b"a"));
}

#[test]
fn test_out_of_bounds() {
    let leaves = vec![b"a".to_vec()];
    let mut tree = MerkleTree::new(&leaves).unwrap();

    assert_eq!(tree.prove(1).err(), Some(MerkleError::IndexOutOfBounds));
    assert_eq!(tree.update(1, b"b").err(), Some(MerkleError::IndexOutOfBounds));
}
