import pytest
from src.callback import DebuggerCallbackHandler
from src.models import Step, Session
import uuid
from sqlalchemy.future import select
from langchain_core.outputs import LLMResult, Generation


class MockConnectionManager:
    def __init__(self):
        self.messages = []

    async def broadcast(self, message):
        self.messages.append(message)


@pytest.mark.asyncio
async def test_callback_start_end(db_session):
    manager = MockConnectionManager()
    session_id = str(uuid.uuid4())

    # Create session first because of FK constraint
    session = Session(id=session_id, input_text="test")
    db_session.add(session)
    await db_session.commit()

    handler = DebuggerCallbackHandler(session_id, db_session, manager)
    run_id = uuid.uuid4()

    await handler.on_llm_start({"name": "TestLLM"}, ["prompt"], run_id=run_id)

    # Verify Step created
    result = await db_session.execute(select(Step).where(Step.session_id == session_id))
    steps = result.scalars().all()
    assert len(steps) == 1
    assert steps[0].step_type == "llm"
    assert steps[0].status == "running"
    assert len(manager.messages) == 1
    assert manager.messages[0]["type"] == "step_start"

    # End
    response = LLMResult(generations=[[Generation(text="result")]])
    await handler.on_llm_end(response, run_id=run_id)

    # Verify Step updated
    # Need to refresh or re-query. Re-query is safer with async session behavior sometimes
    result = await db_session.execute(select(Step).where(Step.id == steps[0].id))
    step = result.scalar_one()

    assert step.status == "completed"
    # Depending on implementation detail of output format
    assert step.output == {"generations": [["result"]]}
    assert len(manager.messages) == 2
    assert manager.messages[1]["type"] == "step_end"
