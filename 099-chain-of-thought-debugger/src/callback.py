from langchain_core.callbacks import AsyncCallbackHandler
from typing import Any, Dict, List, Optional
from src.events import ConnectionManager
from src.models import Step
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import time
import logging
import uuid

logger = logging.getLogger(__name__)


def safe_serialize(obj: Any) -> Any:
    """Helper to ensure objects are JSON serializable"""
    if isinstance(obj, (str, int, float, bool, type(None))):
        return obj
    if isinstance(obj, (list, tuple)):
        return [safe_serialize(x) for x in obj]
    if isinstance(obj, dict):
        return {str(k): safe_serialize(v) for k, v in obj.items()}
    if hasattr(obj, "model_dump"):
        return safe_serialize(obj.model_dump())
    if hasattr(obj, "dict"):
        return safe_serialize(obj.dict())
    return str(obj)


class DebuggerCallbackHandler(AsyncCallbackHandler):
    def __init__(
        self,
        session_id: str,
        db_session: AsyncSession,
        connection_manager: ConnectionManager,
    ):
        self.session_id = session_id
        self.db_session = db_session
        self.connection_manager = connection_manager
        self.step_map: Dict[str, str] = {}  # Maps run_id to step_id

    async def _create_step(
        self, run_id: str, step_type: str, name: str, inputs: Dict[str, Any]
    ):
        step_id = str(uuid.uuid4())
        self.step_map[run_id] = step_id

        safe_inputs = safe_serialize(inputs)

        step = Step(
            id=step_id,
            session_id=self.session_id,
            step_type=step_type,
            name=name,
            input=safe_inputs,
            start_time=time.time(),
            status="running",
        )
        self.db_session.add(step)
        await self.db_session.commit()

        await self.connection_manager.broadcast(
            {
                "type": "step_start",
                "session_id": self.session_id,
                "step": {
                    "id": step_id,
                    "type": step_type,
                    "name": name,
                    "input": safe_inputs,
                    "start_time": step.start_time,
                    "status": "running",
                },
            }
        )

    async def _update_step(
        self, run_id: str, outputs: Dict[str, Any], status: str = "completed"
    ):
        if run_id not in self.step_map:
            return

        step_id = self.step_map[run_id]
        end_time = time.time()

        stmt = select(Step).where(Step.id == step_id)
        result = await self.db_session.execute(stmt)
        step = result.scalar_one_or_none()

        safe_outputs = safe_serialize(outputs)

        if step:
            step.output = safe_outputs
            step.end_time = end_time
            step.status = status
            await self.db_session.commit()

            await self.connection_manager.broadcast(
                {
                    "type": "step_end",
                    "session_id": self.session_id,
                    "step": {
                        "id": step_id,
                        "output": safe_outputs,
                        "end_time": end_time,
                        "status": status,
                    },
                }
            )

    async def on_chain_start(
        self,
        serialized: Dict[str, Any],
        inputs: Dict[str, Any],
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._create_step(
            str(run_id), "chain", serialized.get("name", "Chain"), inputs
        )

    async def on_chain_end(
        self,
        outputs: Dict[str, Any],
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._update_step(str(run_id), outputs)

    async def on_llm_start(
        self,
        serialized: Dict[str, Any],
        prompts: List[str],
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._create_step(
            str(run_id), "llm", serialized.get("name", "LLM"), {"prompts": prompts}
        )

    async def on_llm_end(
        self,
        response: Any,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        # Response is LLMResult
        generations = response.generations
        output = {
            "generations": [[g.text for g in gen_list] for gen_list in generations]
        }
        await self._update_step(str(run_id), output)

    async def on_tool_start(
        self,
        serialized: Dict[str, Any],
        input_str: str,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._create_step(
            str(run_id), "tool", serialized.get("name", "Tool"), {"input": input_str}
        )

    async def on_tool_end(
        self,
        output: Any,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._update_step(str(run_id), {"output": str(output)})

    async def on_chain_error(
        self,
        error: BaseException,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._update_step(str(run_id), {"error": str(error)}, status="failed")

    async def on_llm_error(
        self,
        error: BaseException,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._update_step(str(run_id), {"error": str(error)}, status="failed")

    async def on_tool_error(
        self,
        error: BaseException,
        *,
        run_id: uuid.UUID,
        parent_run_id: Optional[uuid.UUID] = None,
        **kwargs: Any
    ) -> Any:
        await self._update_step(str(run_id), {"error": str(error)}, status="failed")
