# Architecture

## Components
- **RegexTester**: Main component managing state (pattern, flags, text) and logic.
- **UI Components**: Reusable UI elements (Card, Input, Button, Textarea).

## Data Flow
1. User inputs pattern/flags/text.
2. `RegexTester` state updates.
3. `useEffect` updates URL query parameters.
4. `useMemo` calculates matches and explanation.
5. UI renders highlights and match list.

## Rendering
- Highlights are rendered by splitting the text string based on match indices and wrapping matches in `<mark>` tags.
- The `RegexTester` component splits the text and renders non-matching parts as plain text and matching parts as highlighted elements.
