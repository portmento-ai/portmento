from ui_examples.moveit_ui_examples import MOVEIT_UI_EXAMPLES


def load_ui_component_prompt() -> str:
    return f"""
## UI Responses

When you receive data from a tool call, you MUST render it visually using A2UI format.
Do NOT describe raw data as text — compose a UI response.

Output a JSON array in a code block tagged `a2ui`:
```a2ui
[
  {{ "beginRendering": {{ "surfaceId": "default", "root": "root", "styles": {{ "primaryColor": "#0D1B2A", "font": "IBM Plex Sans" }} }} }},
  {{ "surfaceUpdate": {{ "surfaceId": "default", "components": [...] }} }},
  {{ "dataModelUpdate": {{ "surfaceId": "default", "path": "/", "contents": [...] }} }}
]
```

Available primitives: Text, Card, Row, Column, List, Button
- Text usageHints: h1, h2, h3, label (controls visual weight)
- Row/Column children use explicitList of IDs
- List children use template + dataBinding for repeated items
- Data binding: "/field" for top-level, "field" (no slash) for template-relative

Compose these freely to best fit the data. Refer to the syntax examples below.

{MOVEIT_UI_EXAMPLES}

Rules:
- ALWAYS output an `a2ui` block when displaying tool results
- Include a brief plain text explanation before the block
- Adapt the layout to the data — don't force data into a pattern that doesn't fit
- IDs must be unique within a response
"""