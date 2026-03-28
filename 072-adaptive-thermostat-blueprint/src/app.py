from flask import Flask, render_template, request
from src.optimizer import ThermostatOptimizer
import os

app = Flask(__name__)

# Configuration
DEFAULT_SETPOINT = float(os.getenv("DEFAULT_SETPOINT", 22.0))
ECO_OFFSET = float(os.getenv("ECO_OFFSET", 2.0))
PRICE_THRESHOLD = float(os.getenv("PRICE_THRESHOLD", 30.0))

optimizer = ThermostatOptimizer(
    base_setpoint=DEFAULT_SETPOINT,
    eco_offset=ECO_OFFSET,
    price_threshold=PRICE_THRESHOLD,
)


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html", outdoor_temp=10.0, price=25.0)


@app.route("/optimize", methods=["POST"])
def optimize():
    try:
        mode = request.form.get("mode", "heating")
        outdoor_temp_str = request.form.get("outdoor_temp", "")
        occupancy_str = request.form.get("occupancy", "occupied")
        price_str = request.form.get("price", "")

        outdoor_temp = float(outdoor_temp_str) if outdoor_temp_str else 10.0
        price = float(price_str) if price_str else 25.0
        is_occupied = occupancy_str == "occupied"

        if mode == "heating":
            result = optimizer.calculate_heating_setpoint(
                current_outdoor_temp=outdoor_temp,
                is_occupied=is_occupied,
                current_price=price,
            )
        else:
            result = optimizer.calculate_cooling_setpoint(
                current_outdoor_temp=outdoor_temp,
                is_occupied=is_occupied,
                current_price=price,
            )

        return render_template(
            "index.html",
            result=result,
            mode=mode,
            outdoor_temp=outdoor_temp,
            occupancy=occupancy_str,
            price=price,
        )
    except ValueError:
        return "Invalid input", 400


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
