from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from .models import Project, RequestLog

class CostCalculator:
    # Prices per 1k tokens (USD)
    PRICES = {
        "gpt-4o": {"input": 0.005, "output": 0.015},
        "gpt-4-turbo": {"input": 0.01, "output": 0.03},
        "gpt-4": {"input": 0.03, "output": 0.06},
        "gpt-3.5-turbo": {"input": 0.0005, "output": 0.0015},
        "claude-3-5-sonnet": {"input": 0.003, "output": 0.015},
        "claude-3-opus": {"input": 0.015, "output": 0.075},
        "claude-3-haiku": {"input": 0.00025, "output": 0.00125},
    }

    @classmethod
    def calculate_cost(cls, model: str, input_tokens: int, output_tokens: int) -> float:
        # Normalize model name
        base_model = model.lower()

        # Try exact match first
        rates = cls.PRICES.get(base_model)

        # Try partial match (longest match wins)
        if not rates:
            matches = [k for k in cls.PRICES.keys() if k in base_model]
            if matches:
                best_match = max(matches, key=len)
                rates = cls.PRICES[best_match]

        if not rates:
            return 0.0

        input_cost = (input_tokens / 1000.0) * rates["input"]
        output_cost = (output_tokens / 1000.0) * rates["output"]
        return round(input_cost + output_cost, 6)

class Service:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_project_by_name(self, name: str) -> Project | None:
        result = await self.session.execute(select(Project).where(Project.name == name))
        return result.scalar_one_or_none()

    async def list_projects(self) -> list[Project]:
        result = await self.session.execute(select(Project))
        return list(result.scalars().all())

    async def create_project(self, name: str, budget_limit: float) -> Project:
        project = Project(name=name, budget_limit=budget_limit)
        self.session.add(project)
        await self.session.commit()
        await self.session.refresh(project)
        return project

    async def check_budget(self, project: Project) -> bool:
        # Simple check: is current spend < budget limit?
        # If budget_limit is 0, we treat it as no budget (disabled) or free?
        # Let's assume budget_limit > 0 means enforced. 0 means 0 budget.
        # If someone wants unlimited, they set a high number.
        return project.current_spend < project.budget_limit

    async def log_usage(self, project_id: int, model: str, input_tokens: int, output_tokens: int) -> RequestLog:
        cost = CostCalculator.calculate_cost(model, input_tokens, output_tokens)

        # Update project spend
        project = await self.session.get(Project, project_id)
        if project:
            project.current_spend += cost
            self.session.add(project) # Mark as dirty

        # Create log
        log = RequestLog(
            project_id=project_id,
            model=model,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost=cost
        )
        self.session.add(log)

        await self.session.commit()
        await self.session.refresh(log)
        return log
