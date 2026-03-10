# Focus Site Blocker

A Chrome extension to block distracting websites during focus sessions using timer-based allow/block scheduling.

## Features
- **Pomodoro Timer**: Configure focus and break durations.
- **Site Blocking**: Blocks specified websites during focus sessions using Chrome's declarativeNetRequest API.
- **Blocklist Management**: Easily add or remove sites to block.

## Tech Stack
- TypeScript
- React
- Plasmo
- Tailwind CSS
- Vitest

## Development

### Install Dependencies
```bash
make install
```

### Run in Development Mode
```bash
make dev
```
This will start the Plasmo development server and load the extension into Chrome (if configured) or provide a build to load manually.

### Build for Production
```bash
make build
```
The output will be in the `build/` directory (or `extension/` depending on Plasmo config).

### Run Tests
```bash
make test
```

## License
MIT
