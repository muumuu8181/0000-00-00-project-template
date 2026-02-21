import pytest
from llm_cost_tracker.service import CostCalculator, Service

def test_cost_calculation():
    # Example for GPT-4o
    # Input: 1000 tokens -> $0.005
    # Output: 1000 tokens -> $0.015
    # Total: $0.02
    assert CostCalculator.calculate_cost("gpt-4o", 1000, 1000) == 0.02

    # Partial match
    assert CostCalculator.calculate_cost("gpt-4o-2024-05-13", 1000, 1000) == 0.02

    # Edge case: No tokens
    assert CostCalculator.calculate_cost("gpt-4o", 0, 0) == 0.0

    # Edge case: Unknown model
    assert CostCalculator.calculate_cost("unknown-model", 1000, 1000) == 0.0

@pytest.mark.asyncio
async def test_budget_check(session):
    service = Service(session)
    project = await service.create_project(name="test-project", budget_limit=1.0)

    assert await service.check_budget(project) is True

    # Simulate usage
    log = await service.log_usage(project.id, "gpt-4o", 1000, 1000)
    assert log.cost == 0.02

    project.current_spend = 1.01
    assert await service.check_budget(project) is False

@pytest.mark.asyncio
async def test_log_usage_updates_spend(session):
    service = Service(session)
    project = await service.create_project(name="spend-test", budget_limit=10.0)

    assert project.current_spend == 0.0

    # Log usage: $0.02
    await service.log_usage(project.id, "gpt-4o", 1000, 1000)

    await session.refresh(project)
    assert project.current_spend == 0.02
