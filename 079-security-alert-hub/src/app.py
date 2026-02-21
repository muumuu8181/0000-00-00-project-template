import logging
from typing import Tuple, Union

from flask import Flask, Response, jsonify, render_template, request
from pydantic import ValidationError

from src.database import AlertRepository, init_db
from src.deduplication import DeduplicationService
from src.models import Alert
from src.notifications import NotificationService

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

# Initialize DB on startup
init_db()

repo = AlertRepository()
deduplicator = DeduplicationService(repo)
notifier = NotificationService()


@app.route("/")
def dashboard() -> str:
    alerts = repo.get_alerts(limit=50)
    return render_template("dashboard.html", alerts=alerts)


@app.route("/api/alerts", methods=["POST"])
def create_alert() -> Union[Response, Tuple[Response, int]]:
    try:
        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400

        # Pydantic validation
        alert = Alert(**data)

        # Deduplication and Save
        saved = deduplicator.process_alert(alert)

        if saved:
            notifier.send_notification(alert)
            return jsonify({"status": "saved", "id": alert.id}), 201
        else:
            return (
                jsonify(
                    {
                        "status": "duplicate",
                        "message": "Alert suppressed due to deduplication",
                    }
                ),
                200,
            )

    except ValidationError as e:
        return jsonify({"error": e.errors()}), 422
    except Exception as e:
        app.logger.error(f"Error processing alert: {e}")
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
