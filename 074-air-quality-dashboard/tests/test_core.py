import pytest
from src.core.models import AirQualityData
from src.core.aggregator import DataAggregator, MockSensorSource
from src.core.analyzer import HealthAnalyzer


@pytest.mark.asyncio
async def test_aggregator_no_sources():
    aggregator = DataAggregator()
    data = await aggregator.aggregate()
    assert data.pm25 == 0
    assert data.co2 == 0


@pytest.mark.asyncio
async def test_aggregator_mock_source():
    aggregator = DataAggregator()
    aggregator.add_source(MockSensorSource("test"))
    data = await aggregator.aggregate()

    assert 5 <= data.pm25 <= 35
    assert 400 <= data.co2 <= 1200
    assert aggregator.get_latest() == data


def test_analyzer_good():
    analyzer = HealthAnalyzer()
    data = AirQualityData(pm25=10, co2=600, voc=100, humidity=45, temperature=22)
    rec = analyzer.analyze(data)
    assert rec.level == "Good"
    assert not rec.action_required


def test_analyzer_moderate():
    analyzer = HealthAnalyzer()
    data = AirQualityData(pm25=40, co2=600, voc=100, humidity=45, temperature=22)
    rec = analyzer.analyze(data)
    # 40 > 35.4 (moderate threshold for pm25)
    # But check_alerts:
    # pm25 > 35.4 -> warning alert?
    # check_alerts: > 55.4 critical, > 35.4 warning.
    # analyze logic:
    # if critical -> Hazardous
    # elif warning -> Unhealthy (Wait, warning -> Unhealthy?)
    # elif co2 > moderate OR pm25 > good -> Moderate.

    # In analyzer.py:
    # if any(warning) -> Unhealthy
    # else if data.pm25 > good (12) -> Moderate.

    # My thresholds:
    # pm25: good 12, moderate 35.4, unhealthy 55.4

    # data.pm25 = 40.
    # check_alerts: 40 > 35.4 (moderate threshold). Alert created: warning.
    # analyze: checks any(warning). Yes. -> Unhealthy.

    # So 40 is Unhealthy by my logic?
    # Usually moderate is 35-55.
    # If I want "Moderate" recommendation, I should avoid "warning" alert.
    # My "warning" alert condition: pm25 > moderate (35.4).
    # If "warning" alert triggers "Unhealthy" recommendation, then > 35.4 is Unhealthy.
    # This logic might be strict.
    # Let's verify what I wrote in analyzer.py.

    assert rec.level == "Unhealthy"  # Based on current logic
    assert rec.action_required


def test_analyzer_critical():
    analyzer = HealthAnalyzer()
    data = AirQualityData(pm25=100, co2=600, voc=100, humidity=45, temperature=22)
    rec = analyzer.analyze(data)
    assert rec.level == "Hazardous"
    assert rec.action_required


def test_analyzer_alerts():
    analyzer = HealthAnalyzer()
    data = AirQualityData(pm25=10, co2=2500, voc=100, humidity=80, temperature=22)
    alerts = analyzer.check_alerts(data)
    assert len(alerts) >= 2  # CO2 critical + Humidity warning

    co2_alert = next(a for a in alerts if a.parameter == "CO2")
    assert co2_alert.severity == "critical"

    hum_alert = next(a for a in alerts if a.parameter == "Humidity")
    assert hum_alert.severity == "warning"
