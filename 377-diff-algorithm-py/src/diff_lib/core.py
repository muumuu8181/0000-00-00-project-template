from typing import Sequence, TypeVar, List, Dict

from .models import EditOp, EditType

T = TypeVar("T")


def myers_diff(a: Sequence[T], b: Sequence[T]) -> List[EditOp[T]]:
    """
    Computes the shortest edit script (SES) using the Myers difference algorithm.

    Args:
        a: The original sequence.
        b: The new sequence.

    Returns:
        A list of EditOp objects representing the differences.
    """
    n = len(a)
    m = len(b)
    max_d = n + m

    # v[k] holds the x coordinate of the furthest reaching path in diagonal k
    v: Dict[int, int] = {1: 0}

    # Trace stores the state of v at each depth d for backtracking
    trace: List[Dict[int, int]] = []

    for d in range(max_d + 1):
        # We need V_{d-1} to compute V_d.
        # Let's assume v holds V_{d-1} at start of loop.
        trace.append(v.copy())

        # Now compute V_d. We can update v in place because k steps by 2.
        # But wait, we need v[k-1] and v[k+1] from V_{d-1}.
        # If we update v[k], we don't overwrite k-1 or k+1.
        # So it is safe.

        for k in range(-d, d + 1, 2):
            prev_x_down = v.get(k + 1, -1)
            prev_x_right = v.get(k - 1, -1)

            if k == -d or (k != d and prev_x_right < prev_x_down):
                x = prev_x_down
            else:
                x = prev_x_right + 1

            y = x - k

            while x < n and y < m and a[x] == b[y]:
                x += 1
                y += 1

            v[k] = x

            if x >= n and y >= m:
                # We found the solution at step D.
                # trace has 0..D (size D+1). trace[i] is V_{i-1}?
                # trace[0] is V_{-1}? No.
                # trace[0] is V_0 (initial {1:0}).
                # We are at step d (0-indexed loop).
                # So trace[d] is V_{d-1} effectively (start of step).
                # We just computed the move that reaches End.
                # So we can backtrack from here using trace.
                # We need to pass the CURRENT 'v' as the final state?
                # Or just start backtracking from (N, M) using trace which goes up to d.
                return _backtrack(trace, a, b, x, y, d)

    return []


def _backtrack(
    trace: List[Dict[int, int]],
    a: Sequence[T],
    b: Sequence[T],
    end_x: int,
    end_y: int,
    max_d: int,
) -> List[EditOp[T]]:
    x, y = end_x, end_y
    edits: List[EditOp[T]] = []

    # We loop from max_d down to 1.
    # At each step d, we used trace[d] (which is V_{d-1}) to get to V_d.
    # trace[0] is V_0.

    for d in range(max_d, 0, -1):
        v_prev = trace[
            d
        ]  # This is V_{d-1} because we appended before update in the loop.
        k = x - y

        # Determine which move we made to get to (x,y)
        # Check standard condition using v_prev

        # Valid k range for prev step: -(d-1) to (d-1)
        # But we just check the values.

        prev_x_down = v_prev.get(k + 1, -1)
        prev_x_right = v_prev.get(k - 1, -1)

        is_down = False
        if k == -d or (k != d and prev_x_right < prev_x_down):
            is_down = True

        if is_down:
            prev_k = k + 1
            start_x = prev_x_down
            start_y = start_x - prev_k
            # Vertical move: (start_x, start_y) -> (start_x, start_y + 1)
            # x stays same, y increases.
            # Edit happens AFTER snake from previous step.
            # But here we are backtracking.
            # (start_x, start_y) is END of snake in step d-1.
            # Then we did INSERT: (start_x, start_y) -> (start_x, start_y+1)
            # Then we did SNAKE to (x, y).

            # 1. Reverse Snake
            while x > start_x and y > (start_y + 1):
                x -= 1
                y -= 1
                edits.append(EditOp(EditType.KEEP, a[x], x, y))

            # 2. Reverse Insert
            y -= 1
            edits.append(EditOp(EditType.INSERT, b[y], None, y))

        else:
            prev_k = k - 1
            start_x = prev_x_right
            start_y = start_x - prev_k
            # Horizontal move: (start_x, start_y) -> (start_x + 1, start_y)
            # x increases, y same.

            # 1. Reverse Snake
            while x > (start_x + 1) and y > start_y:
                x -= 1
                y -= 1
                edits.append(EditOp(EditType.KEEP, a[x], x, y))

            # 2. Reverse Delete
            x -= 1
            edits.append(EditOp(EditType.DELETE, a[x], x, None))

    # After the loop, we are at d=0.
    # We might still have a snake from (0,0) to current (x,y).
    while x > 0 and y > 0:
        x -= 1
        y -= 1
        edits.append(EditOp(EditType.KEEP, a[x], x, y))

    return list(reversed(edits))
