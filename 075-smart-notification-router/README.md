# Smart Notification Router

An intelligent notification router for Home Assistant, implemented as an AppDaemon app.
It routes notifications based on time, presence, and priority, with escalation logic and history logging.

## Features

- **Priority Routing**:
  - `critical`: Bypasses sleep mode and presence checks. Escalate to backup if away.
  - `normal`: Suppressed during sleep.
  - `low`: Logged only, never pushes during sleep.
- **Sleep Suppression**: Checks an `input_boolean` or time range to suppress non-critical alerts.
- **Presence Awareness**: Checks `device_tracker` to avoid sending to empty homes (unless critical).
- **History Logging**: All notifications are logged to a SQLite database.
- **Escalation**: If a critical alert is sent and the user is away, it notifies a backup target.

## Tech Stack

- Python 3.10+
- Home Assistant AppDaemon
- SQLite
- YAML Configuration

## Installation

1. Install AppDaemon in your Home Assistant environment.
2. Copy `src/` contents to your AppDaemon `apps/` directory.
3. Configure `apps.yaml`.

## Configuration (`apps.yaml`)

```yaml
smart_notification_router:
  module: router
  class: NotificationRouter
  database_path: /conf/notifications.db
  sleep_entity: input_boolean.sleep_mode
  presence_entity: device_tracker.my_phone
  notify_service: notify.mobile_app_my_phone
  backup_notify_service: notify.mobile_app_partner
```

## Development

1.  **Install dependencies**:
    ```bash
    make install
    ```

2.  **Run Tests**:
    ```bash
    make test
    ```

3.  **Lint/Format**:
    ```bash
    make lint
    make format
    ```

## License

MIT
