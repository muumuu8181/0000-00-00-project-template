# Dynamic Daily Template (042)

An Obsidian plugin to generate daily notes from dynamic templates that include weather, calendar events, yesterday's incomplete tasks, and custom variables from external APIs.

## Features

- **Weather Integration**: Fetches weather data for your location.
- **Calendar Integration**: Fetches events for the day.
- **Dynamic Templating**: Uses placeholders to insert data into your daily note.

## Development

### Setup

```bash
npm install
```

### Build

```bash
npm run build
```

### Test

```bash
make test
```

### Lint

```bash
npm run lint
```

## Configuration

Set up your API keys in the plugin settings.

See `.env.example` for environment variable structure if running standalone tests that require real APIs (though tests mock them).
