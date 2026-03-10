# ⌨️ Typing Shortcut Trainer

Master your keyboard shortcuts for VS Code, Vim, and Emacs. Build muscle memory through flashcards and quizzes.

## Features

- **Flashcard Mode**: Practice shortcuts by flipping cards.
- **Quiz Mode**: Test your knowledge by typing the correct shortcut for an action.
- **Weakest Link Tracking**: Identify shortcuts you struggle with the most.
- **Custom Sets**: Create your own shortcut sets for any application.
- **Predefined Sets**: Includes popular shortcuts for VS Code, Vim, and Emacs.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Playwright (E2E)
- **State/Storage**: React State + LocalStorage (Client-side persistence)

## Setup

1. **Install Dependencies**:
   ```bash
   make install
   ```

2. **Run Development Server**:
   ```bash
   make dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Run Tests**:
   ```bash
   make test
   ```

## Usage

1. **Dashboard**: Select a shortcut set (e.g., VS Code Default) and choose a mode (Flashcards or Quiz).
2. **Flashcards**: Click the card to reveal the shortcut. Use "Next" and "Previous" buttons to navigate.
3. **Quiz**: Type the shortcut (e.g., `Ctrl+C`) corresponding to the action shown. Get instant feedback.
4. **Custom Sets**: Go to "Custom Sets" to create new collections. Click "Edit" to add shortcuts.

## Screenshot

(Add screenshot here)

## License

MIT
