# Architecture

## Overview
This library parses Cron expressions and schedules Next/Prev occurrences efficiently using bitmasks.

## Data Structures

### Expression
The core struct is `Expression`, which holds bitmasks for each time field:
- `Second`: 60 bits (0-59)
- `Minute`: 60 bits (0-59)
- `Hour`: 24 bits (0-23)
- `Dom`: 31 bits (1-31)
- `Month`: 12 bits (1-12)
- `Dow`: 7 bits (0-6)

Using bitmasks allows O(1) checks for field matching and simple iteration logic.

It also stores `DomStar` and `DowStar` booleans to distinguish between `*` and `1-31`/`0-6` for Day-of-Month and Day-of-Week intersection logic (standard cron behavior).

## Algorithm

### Parsing
The parser splits the string into 5 or 6 fields.
Each field is parsed into a bitmask:
- `*`: All bits set.
- `1,2,3`: Bits 1, 2, 3 set.
- `1-5`: Bits 1 to 5 set.
- `*/5`: Every 5th bit set.

### Next Occurrence
To find the next occurrence after time `t`:
1. Start from `t + 1 second` (truncated to second precision).
2. Iterate loop (year limit 5 years):
   - Check **Month**: If bit not set, jump to start of next valid month. Reset lower fields. Continue.
   - Check **Day**: Check if DOM and DOW match. Logic handles `DomStar`/`DowStar` rules. If mismatch, jump to start of next day. Reset lower fields. Continue.
   - Check **Hour**: If bit not set, jump to next valid hour. Reset lower fields. Continue.
   - Check **Minute**: If bit not set, jump to next valid minute. Reset lower fields. Continue.
   - Check **Second**: If bit not set, jump to next valid second. Continue.
   - If all match, return `t`.

This approach avoids checking every second and instead jumps by fields, making it very efficient.

### Previous Occurrence
Similar to Next, but:
1. Start from `t - 1 second`.
2. Iterate backwards.
3. When jumping to previous month/day/hour, set lower fields to their maximum values (e.g., month 12, day 31, 23:59:59).

## Complexity
- Parsing: O(L) where L is string length.
- Next/Prev: Worst case is bounded by the distance to the next occurrence, but field-jumping makes it very fast on average. Space complexity is O(1) (fixed size struct).
