extern crate alloc;
use alloc::vec::Vec;
use core::cmp::min;

/// Calculates the Levenshtein distance between two strings.
///
/// The Levenshtein distance is the minimum number of single-character edits (insertions, deletions, or substitutions)
/// required to change one word into the other.
///
/// # Examples
/// ```
/// use string_utils::similarity::levenshtein;
/// assert_eq!(levenshtein("kitten", "sitting"), 3);
/// assert_eq!(levenshtein("rosettacode", "raisethysword"), 8);
/// ```
pub fn levenshtein(a: &str, b: &str) -> usize {
    let mut a_chars: Vec<char> = a.chars().collect();
    let mut b_chars: Vec<char> = b.chars().collect();

    // Ensure b is the shorter string to minimize space
    if a_chars.len() < b_chars.len() {
        core::mem::swap(&mut a_chars, &mut b_chars);
    }

    let m = a_chars.len();
    let n = b_chars.len();

    if m == 0 {
        return n;
    }
    if n == 0 {
        return m;
    }

    // Initialize first row: 0, 1, 2, ..., n
    let mut row: Vec<usize> = (0..=n).collect();
    // Initialize next row with zeros
    let mut next_row: Vec<usize> = alloc::vec![0; n + 1];

    for (i, &ca) in a_chars.iter().enumerate() {
        next_row[0] = i + 1;
        for (j, &cb) in b_chars.iter().enumerate() {
            let cost = if ca == cb { 0 } else { 1 };
            // standard Levenshtein logic
            next_row[j + 1] = min(
                next_row[j] + 1, // deletion from b (insertion into a) - Wait, names are tricky.
                // It's usually: insertion, deletion, substitution.
                min(
                    row[j + 1] + 1, // deletion from a
                    row[j] + cost,  // substitution
                ),
            );
        }
        // Move next_row to row
        row.copy_from_slice(&next_row);
    }

    row[n]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_levenshtein_basic() {
        assert_eq!(levenshtein("kitten", "sitting"), 3);
        assert_eq!(levenshtein("book", "back"), 2);
    }

    #[test]
    fn test_levenshtein_empty() {
        assert_eq!(levenshtein("", ""), 0);
        assert_eq!(levenshtein("a", ""), 1);
        assert_eq!(levenshtein("", "abc"), 3);
    }

    #[test]
    fn test_levenshtein_unicode() {
        assert_eq!(levenshtein("café", "coffee"), 4); // café -> c:0, a->o:1, f:0, é->f:1 + ee:2? No.
                                                      // café (4 chars)
                                                      // coffee (6 chars)
                                                      // c-c (0)
                                                      // a-o (1)
                                                      // f-f (0)
                                                      // é-f (1)
                                                      // -e (1)
                                                      // -e (1)
                                                      // Total 4?
                                                      // Let's check:
                                                      // c a f é
                                                      // c o f f e e
                                                      // 0 1 0 1 1 1 = 4. Correct.

        assert_eq!(levenshtein("こんにちは", "こんちには"), 2); // Swap of characters = 2 edits (del+ins or sub+sub)
    }
}
