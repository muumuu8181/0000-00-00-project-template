from typing import Dict, Any
import argparse
import json


class ThermostatOptimizer:
    def __init__(
        self,
        base_setpoint: float = 22.0,
        eco_offset: float = 2.0,
        price_threshold: float = 30.0,
        price_penalty: float = 1.0,
    ):
        self.base_setpoint = base_setpoint
        self.eco_offset = eco_offset
        self.price_threshold = price_threshold
        self.price_penalty = price_penalty

    def calculate_heating_setpoint(
        self, current_outdoor_temp: float, is_occupied: bool, current_price: float
    ) -> Dict[str, Any]:
        """
        Calculates the optimal heating setpoint.

        Args:
            current_outdoor_temp: Current outdoor temperature in Celsius.
            is_occupied: Whether the space is occupied.
            current_price: Current electricity price (unit/kWh).

        Returns:
            Dictionary containing the calculated setpoint and the reasoning.
        """
        target_temp = self.base_setpoint
        adjustments = []

        # Occupancy Logic
        if not is_occupied:
            target_temp -= self.eco_offset
            adjustments.append(f"Unoccupied: -{self.eco_offset}°C")
        else:
            adjustments.append("Occupied: No change")

        # Price Logic
        if current_price > self.price_threshold:
            target_temp -= self.price_penalty
            adjustments.append(
                f"High Price ({current_price} > {self.price_threshold}): -{self.price_penalty}°C"
            )
        else:
            adjustments.append("Price OK: No change")

        # Weather Logic (Cold weather boost)
        if current_outdoor_temp < 10.0:
            boost = 1.0
            target_temp += boost
            adjustments.append(
                f"Cold Outdoor ({current_outdoor_temp}°C < 10°C): +{boost}°C"
            )

        return {
            "final_setpoint": round(target_temp, 1),
            "base_setpoint": self.base_setpoint,
            "adjustments": adjustments,
        }

    def calculate_cooling_setpoint(
        self, current_outdoor_temp: float, is_occupied: bool, current_price: float
    ) -> Dict[str, Any]:
        """
        Calculates the optimal cooling setpoint.
        """
        target_temp = self.base_setpoint  # e.g., 24.0 for cooling usually
        adjustments = []

        # Occupancy Logic (For cooling, we increase temp to save energy)
        if not is_occupied:
            target_temp += self.eco_offset
            adjustments.append(f"Unoccupied: +{self.eco_offset}°C")
        else:
            adjustments.append("Occupied: No change")

        # Price Logic (Increase temp to save energy/money)
        if current_price > self.price_threshold:
            target_temp += self.price_penalty
            adjustments.append(
                f"High Price ({current_price} > {self.price_threshold}): +{self.price_penalty}°C"
            )
        else:
            adjustments.append("Price OK: No change")

        # Weather Logic (Hot weather pre-cool? Or just harder work)
        # If it's super hot outside, maybe we accept a slightly higher indoor temp to reduce load?
        if current_outdoor_temp > 35.0:
            relief = 1.0
            target_temp += relief
            adjustments.append(
                f"Extreme Heat ({current_outdoor_temp}°C > 35°C): +{relief}°C (Load Shedding)"
            )

        return {
            "final_setpoint": round(target_temp, 1),
            "base_setpoint": self.base_setpoint,
            "adjustments": adjustments,
        }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Adaptive Thermostat Optimizer CLI")
    parser.add_argument(
        "--mode", choices=["heating", "cooling"], default="heating", help="System mode"
    )
    parser.add_argument(
        "--outdoor-temp", type=float, required=True, help="Outdoor temperature (C)"
    )
    parser.add_argument(
        "--occupancy",
        choices=["occupied", "unoccupied"],
        required=True,
        help="Occupancy status",
    )
    parser.add_argument(
        "--price", type=float, required=True, help="Electricity price (cents/kWh)"
    )
    parser.add_argument("--json", action="store_true", help="Output JSON")

    args = parser.parse_args()

    optimizer = ThermostatOptimizer()
    is_occupied = args.occupancy == "occupied"

    if args.mode == "heating":
        result = optimizer.calculate_heating_setpoint(
            args.outdoor_temp, is_occupied, args.price
        )
    else:
        result = optimizer.calculate_cooling_setpoint(
            args.outdoor_temp, is_occupied, args.price
        )

    if args.json:
        print(json.dumps(result))
    else:
        print(f"Optimal Setpoint: {result['final_setpoint']}°C")
        for adj in result["adjustments"]:
            print(f"- {adj}")
