# 075-smart-notification-router

A Smart Notification Router for Home Assistant AppDaemon.

This AppDaemon app routes notifications based on user presence, time of day (sleep mode), and priority. It also includes an escalation mechanism for critical alerts and logs all notifications to a SQLite database.

## Features

- **Intelligent Routing**: Delivers notifications only to active users (based on `person` entity state).
- **Sleep Mode Awareness**: Suppresses non-critical notifications when the user is sleeping (configurable via `input_boolean`).
- **Priority Handling**:
  - `low`: Suppressed during sleep.
  - `normal`: Standard delivery.
  - `high`: Overrides sleep mode.
  - `critical`: Overrides sleep mode and triggers escalation if not acknowledged.
- **Escalation**: If a critical notification is not acknowledged within a set time, it escalates to a backup notification target (e.g., all speakers).
- **History Logging**: All notifications are logged to a local SQLite database for auditing.

## Configuration (apps.yaml)

```yaml
smart_notification_router:
  module: router
  class: SmartNotificationRouter
  db_path: /conf/notifications.db
  sleep_entity: input_boolean.sleep_mode
  escalation_delay: 300  # seconds
  backup_target: notify.mobile_app_backup_phone
  users:
    - name: alice
      tracker: person.alice
      notify_service: notify.mobile_app_alice
    - name: bob
      tracker: person.bob
      notify_service: notify.mobile_app_bob
```

## Usage

Trigger a notification via a Home Assistant event `SMART_NOTIFY`:

```yaml
event_type: SMART_NOTIFY
event_data:
  message: "Front door was opened!"
  title: "Security Alert"
  priority: "critical"
  target_user: "alice"  # Optional: specific user
```

To acknowledge (stop escalation):

```yaml
event_type: SMART_NOTIFY_ACK
event_data:
  notification_id: "unique_id_from_original_event"
```

## Development

### Requirements

- Python 3.10+
- `make`

### Commands

- `make install`: Install dependencies.
- `make test`: Run unit tests.
- `make lint`: Run linting (ruff, black, mypy).
- `make clean`: Clean build artifacts.

## License

MIT
