from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.const import (
    UnitOfTemperature,
    PERCENTAGE,
    CONCENTRATION_PARTS_PER_MILLION,
    CONCENTRATION_MICROGRAMS_PER_CUBIC_METER,
)
from .const import DOMAIN


async def async_setup_entry(hass, entry, async_add_entities):
    data = hass.data[DOMAIN][entry.entry_id]
    aggregator = data["aggregator"]
    analyzer = data["analyzer"]

    entities = [
        AirQualitySensor(
            aggregator,
            "PM2.5",
            "pm25",
            CONCENTRATION_MICROGRAMS_PER_CUBIC_METER,
            "mdi:blur",
            SensorDeviceClass.PM25,
        ),
        AirQualitySensor(
            aggregator,
            "CO2",
            "co2",
            CONCENTRATION_PARTS_PER_MILLION,
            "mdi:molecule-co2",
            SensorDeviceClass.CO2,
        ),
        AirQualitySensor(
            aggregator,
            "VOC",
            "voc",
            "ppb",
            "mdi:cloud",
            SensorDeviceClass.VOLATILE_ORGANIC_COMPOUNDS_PARTS,
        ),
        AirQualitySensor(
            aggregator,
            "Humidity",
            "humidity",
            PERCENTAGE,
            "mdi:water-percent",
            SensorDeviceClass.HUMIDITY,
        ),
        AirQualitySensor(
            aggregator,
            "Temperature",
            "temperature",
            UnitOfTemperature.CELSIUS,
            "mdi:thermometer",
            SensorDeviceClass.TEMPERATURE,
        ),
        HealthRecommendationSensor(aggregator, analyzer),
    ]
    async_add_entities(entities, True)


class AirQualitySensor(SensorEntity):
    def __init__(self, aggregator, name, attribute, unit, icon, device_class=None):
        self._aggregator = aggregator
        self._name = name
        self._attribute = attribute
        self._unit = unit
        self._icon = icon
        self._device_class = device_class
        self._attr_unique_id = f"air_quality_{attribute}"
        self._attr_name = f"Air Quality {name}"

    @property
    def native_value(self):
        data = self._aggregator.get_latest()
        if data:
            val = getattr(data, self._attribute)
            # Round for display
            return round(val, 1)
        return None

    @property
    def native_unit_of_measurement(self):
        return self._unit

    @property
    def icon(self):
        return self._icon

    @property
    def device_class(self):
        return self._device_class

    async def async_update(self):
        # Trigger aggregation
        await self._aggregator.aggregate()


class HealthRecommendationSensor(SensorEntity):
    def __init__(self, aggregator, analyzer):
        self._aggregator = aggregator
        self._analyzer = analyzer
        self._attr_unique_id = "air_quality_health_recommendation"
        self._attr_name = "Air Quality Recommendation"
        self._attr_icon = "mdi:medical-bag"

    @property
    def native_value(self):
        data = self._aggregator.get_latest()
        if data:
            rec = self._analyzer.analyze(data)
            return rec.level
        return "Unknown"

    @property
    def extra_state_attributes(self):
        data = self._aggregator.get_latest()
        if data:
            rec = self._analyzer.analyze(data)
            alerts = self._analyzer.check_alerts(data)
            return {
                "message": rec.message,
                "action_required": rec.action_required,
                "alerts": [f"{a.parameter}: {a.message}" for a in alerts],
            }
        return {}

    async def async_update(self):
        await self._aggregator.aggregate()
