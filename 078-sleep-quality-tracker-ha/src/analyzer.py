from src.models import AutomationAction, SleepData


class SleepAnalyzer:
    @staticmethod
    def analyze(data: SleepData) -> AutomationAction:
        score = data.score

        if score < 60:
            return AutomationAction(
                scene_id="scene.morning_gentle",
                light_brightness=100,
                light_color_temp=2700,
                thermostat_temperature=22.0,
                message="Low sleep score. Gentle wake up activated.",
            )
        elif 60 <= score <= 80:
            return AutomationAction(
                scene_id="scene.morning_normal",
                light_brightness=200,
                light_color_temp=4000,
                thermostat_temperature=21.0,
                message="Average sleep score. Normal routine activated.",
            )
        else:  # score > 80
            return AutomationAction(
                scene_id="scene.morning_energetic",
                light_brightness=255,
                light_color_temp=6000,
                thermostat_temperature=20.0,
                message="High sleep score! Energetic start activated.",
            )
