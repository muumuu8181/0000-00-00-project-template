from src.core import AirQualityAggregator, HealthLevel, SensorData


def test_initial_state() -> None:
    aggregator = AirQualityAggregator()
    status = aggregator.get_aggregated_status()

    assert status.health_level == HealthLevel.GOOD
    assert status.average_pm25 is None
    assert status.average_co2 is None
    assert status.average_voc is None
    assert len(status.alerts) == 0
    assert "No data available." in status.recommendations


def test_single_reading() -> None:
    aggregator = AirQualityAggregator()
    data = SensorData(pm25=10.0, co2=400.0, voc=100.0, temperature=20.0, humidity=50.0)
    aggregator.add_reading("sensor1", data)

    status = aggregator.get_aggregated_status()
    assert status.average_pm25 == 10.0
    assert status.average_co2 == 400.0
    assert status.health_level == HealthLevel.GOOD


def test_multiple_readings_average() -> None:
    aggregator = AirQualityAggregator()
    aggregator.add_reading("s1", SensorData(pm25=10.0))
    aggregator.add_reading("s2", SensorData(pm25=20.0))

    status = aggregator.get_aggregated_status()
    assert status.average_pm25 == 15.0


def test_pm25_thresholds() -> None:
    aggregator = AirQualityAggregator()

    # Moderate
    aggregator.add_reading("s1", SensorData(pm25=13.0))
    status = aggregator.get_aggregated_status()
    assert status.health_level == HealthLevel.MODERATE
    assert any("moderate" in r.lower() for r in status.recommendations)

    # Unhealthy
    aggregator.add_reading("s1", SensorData(pm25=40.0))
    status = aggregator.get_aggregated_status()
    assert status.health_level == HealthLevel.UNHEALTHY
    assert any("High PM2.5" in a for a in status.alerts)


def test_co2_thresholds() -> None:
    aggregator = AirQualityAggregator()

    # High CO2 -> Moderate (if not hazardous)
    aggregator.add_reading("s1", SensorData(co2=1100.0))
    status = aggregator.get_aggregated_status()
    # Should be at least moderate
    assert status.health_level == HealthLevel.MODERATE
    assert any("CO2 levels are high" in r for r in status.recommendations)

    # Very High CO2 -> Unhealthy
    aggregator.add_reading("s1", SensorData(co2=2500.0))
    status = aggregator.get_aggregated_status()
    assert status.health_level == HealthLevel.UNHEALTHY
    assert any("Very High CO2" in a for a in status.alerts)


def test_voc_threshold() -> None:
    aggregator = AirQualityAggregator()
    aggregator.add_reading("s1", SensorData(voc=600.0))
    status = aggregator.get_aggregated_status()
    assert any("Elevated VOCs" in r for r in status.recommendations)


def test_humidity_threshold() -> None:
    aggregator = AirQualityAggregator()
    aggregator.add_reading("s1", SensorData(humidity=70.0))
    status = aggregator.get_aggregated_status()
    assert any("High humidity" in r for r in status.recommendations)

    aggregator.add_reading("s1", SensorData(humidity=20.0))
    status = aggregator.get_aggregated_status()
    assert any("Low humidity" in r for r in status.recommendations)


def test_missing_metrics() -> None:
    aggregator = AirQualityAggregator()
    aggregator.add_reading("s1", SensorData(pm25=10.0))  # Only PM2.5
    status = aggregator.get_aggregated_status()

    assert status.average_pm25 == 10.0
    assert status.average_co2 is None
    assert status.average_voc is None
