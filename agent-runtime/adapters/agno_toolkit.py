from typing import Any, Dict, List, Optional

from agno.tools.function import Function
from agno.tools.toolkit import Toolkit
from sqlalchemy.orm import Session

from models.models import Skill
from services.ToolService import ToolService, ToolSpec, ResolvedTool
from tools.builtin import BUILTIN_TOOLS


class DynamicToolkit(Toolkit):
    """
    Agno toolkit that combines tenant-specific DB tools with built-in utility tools.
    Pass `cached_specs` to skip the DB lookup and use pre-loaded tool specs.
    Pass `skills` to enable the load_skill tool.
    """

    def __init__(
        self,
        tenant_nano_id: str,
        tenant_id: int,
        db: Session,
        bearer_token: Optional[str] = None,
        cached_specs: Optional[List[ToolSpec]] = None,
        skills: Optional[List[Skill]] = None,
        **kwargs: Any
    ) -> None:
        super().__init__(name="dynamic_toolkit", tools=[], auto_register=False, **kwargs)

        self.tenant_nano_id = tenant_nano_id
        self.db = db

        tool_service = ToolService(db, bearer_token=bearer_token)

        if cached_specs is not None:
            resolved_tools = tool_service.build_resolved_tools_from_specs(cached_specs)
        else:
            try:
                resolved_tools = tool_service.load_tools_by_nano_id(tenant_nano_id)
            except ValueError:
                resolved_tools = []

        for resolved_tool in resolved_tools:
            self._register_resolved_tool(resolved_tool)

        for fn, name, description, parameters, _label in BUILTIN_TOOLS:
            self._register_function(fn, name, description, parameters)

        if skills:
            self._register_load_skill(tenant_id, skills)

    def _register_load_skill(self, tenant_id: int, skills: List[Skill]) -> None:
        skill_map = {s.name: s.content for s in skills}

        async def load_skill(name: str) -> str:
            """
            Load the full instructions for a skill by name.

            Args:
                name: The exact name of the skill to load.
            """
            content = skill_map.get(name)
            if content is None:
                available = ", ".join(skill_map.keys())
                return f"Skill '{name}' not found. Available skills: {available}"
            return content

        self._register_function(
            load_skill,
            "load_skill",
            "Load the full instructions for a skill by name before executing it.",
            {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "The exact name of the skill to load."}
                },
                "required": ["name"],
            },
        )

    def _register_resolved_tool(self, resolved_tool: ResolvedTool) -> None:
        parameters = self._build_agno_parameters(resolved_tool.input_schema)
        self._register_function(
            resolved_tool.execute,
            resolved_tool.name,
            resolved_tool.description,
            parameters,
        )

    def _register_function(
        self,
        fn: Any,
        name: str,
        description: str,
        parameters: Dict[str, Any],
    ) -> None:
        self.async_functions[name] = Function(
            name=name,
            description=description,
            parameters=parameters,
            entrypoint=fn,
            skip_entrypoint_processing=True,
        )

    def _build_agno_parameters(self, input_schema: Dict[str, Any]) -> Dict[str, Any]:
        if not input_schema:
            return {"type": "object", "properties": {}, "required": []}

        parameters: Dict[str, Any] = {
            "type": input_schema.get("type", "object"),
            "properties": input_schema.get("properties", {}),
            "required": input_schema.get("required", []),
        }

        if "additionalProperties" in input_schema:
            parameters["additionalProperties"] = input_schema["additionalProperties"]

        return parameters
