import os
import sys
from unittest.mock import MagicMock

# Also ensure src is in path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Mock homeassistant modules to avoid import errors during test collection
sys.modules["homeassistant"] = MagicMock()
sys.modules["homeassistant.core"] = MagicMock()
sys.modules["homeassistant.config_entries"] = MagicMock()
sys.modules["homeassistant.const"] = MagicMock()
sys.modules["homeassistant.helpers"] = MagicMock()
sys.modules["homeassistant.helpers.typing"] = MagicMock()
sys.modules["homeassistant.components"] = MagicMock()
sys.modules["homeassistant.components.sensor"] = MagicMock()

# Setup constants on the mock
sys.modules["homeassistant.const"].UnitOfTemperature = MagicMock()  # type: ignore
sys.modules["homeassistant.const"].UnitOfTemperature.CELSIUS = "°C"  # type: ignore
sys.modules["homeassistant.const"].PERCENTAGE = "%"  # type: ignore
sys.modules["homeassistant.const"].CONCENTRATION_PARTS_PER_MILLION = "ppm"  # type: ignore
sys.modules["homeassistant.const"].CONCENTRATION_MICROGRAMS_PER_CUBIC_METER = "µg/m³"  # type: ignore

sys.modules["homeassistant.components.sensor"].SensorEntity = MagicMock  # type: ignore
sys.modules["homeassistant.components.sensor"].SensorDeviceClass = MagicMock()  # type: ignore
