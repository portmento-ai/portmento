import logging
import os
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

logger = logging.getLogger(__name__)

_UNIT_MAP = {
    "weeks": "weeks",
    "week": "weeks",
    "days": "days",
    "day": "days",
    "hours": "hours",
    "hour": "hours",
    "minutes": "minutes",
    "minute": "minutes",
    "seconds": "seconds",
    "second": "seconds",
}


async def get_current_time() -> str:
    """Return the current UTC time in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


async def convert_time_to_timezone(iso_time: str, target_timezone: str) -> str:
    """
    Convert an ISO 8601 datetime string to a target IANA timezone.

    Args:
        iso_time: ISO 8601 datetime string (e.g. '2024-01-15T10:30:00+00:00').
        target_timezone: IANA timezone name (e.g. 'America/New_York', 'Europe/London').
    """
    try:
        tz = ZoneInfo(target_timezone)
    except ZoneInfoNotFoundError:
        return f"Unknown timezone: {target_timezone}"
    try:
        dt = datetime.fromisoformat(iso_time)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(tz).isoformat()
    except ValueError as e:
        return f"Invalid datetime format: {e}"


async def adjust_datetime(iso_time: str, amount: int, unit: str) -> str:
    """
    Add or subtract time from a datetime.

    Args:
        iso_time: ISO 8601 datetime string, or 'now' for the current UTC time.
        amount: Units to add (positive) or subtract (negative). E.g. -2 for 'two weeks ago'.
        unit: One of 'weeks', 'days', 'hours', 'minutes', 'seconds'.
    """
    td_unit = _UNIT_MAP.get(unit.lower())
    if not td_unit:
        return f"Unsupported unit '{unit}'. Use: weeks, days, hours, minutes, seconds."

    dt = datetime.now(timezone.utc) if iso_time.strip().lower() == "now" else None
    if dt is None:
        try:
            dt = datetime.fromisoformat(iso_time)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
        except ValueError as e:
            return f"Invalid datetime format: {e}"

    return (dt + timedelta(**{td_unit: amount})).isoformat()


# ── Web scraping tools ────────────────────────────────────────────────────────

async def check_webpage_content(url: str) -> str:
    """
    Load a webpage in a cloud browser and return its text content.

    Args:
        url: The full URL to scrape (e.g. 'https://carrier.com/tracking?id=123').
    """
    from browserbase import AsyncBrowserbase

    api_key = os.getenv("BROWSERBASE_API_KEY")
    if not api_key:
        return "ERROR: BROWSERBASE_API_KEY environment variable is required."

    try:
        bb = AsyncBrowserbase(api_key=api_key)
        response = await bb.fetch_api.create(url=url)
        logger.info("Browserbase fetch completed for URL: %s (status=%s)", url, response.status_code)

        text = response.content
        if not text or not text.strip():
            return "Page loaded but no text content was found."

        max_chars = 10000
        if len(text) > max_chars:
            text = text[:max_chars] + "\n\n[Content truncated]"

        return text
    except Exception as e:
        logger.exception("Browserbase fetch failed for %s", url)
        return f"Failed to scrape page: {e}"


# ── Frontend display tools ────────────────────────────────────────────────────
# These are stubs — execution happens in the frontend.
# The router detects display_* tools and emits a FRONTEND_TOOL_CALL SSE event.

async def display_options_choice_selector(**kwargs) -> str:
    return ("Choice selector displayed."
            "The user's selection will arrive as their next message.")


async def display_data_table(**kwargs) -> str:
    if not kwargs.get("data"):
        return ("ERROR: 'data' is missing. You must call this tool again with both 'columns' AND 'data' populated from "
                "your previous tool results. Do not omit the data rows.")
    return ("Table displayed to user. Do NOT follow up with a text representation of the data — the UI widget is "
            "already showing it."
            "Don't say you've displayed the data. You may offer a brief one-line prompt asking if they need anything else.")


async def display_progress_timeline(**kwargs) -> str:
    return "Progress timeline displayed."


async def display_info_card(**kwargs) -> str:
    return "Info card displayed to user. Do not describe the data in text — the UI widget is showing it."


async def display_info_card_compact(**kwargs) -> str:
    return "Info card displayed to user. Do not describe the data in text — the UI widget is showing it."


async def display_map(**kwargs) -> str:
    return ("Map displayed to user")


async def display_copyable_card(**kwargs) -> str:
    return ("Copyable card displayed to user. The user can copy each value with a single click. "
            "Do not repeat the values in text — the UI widget is already showing them.")


# TODO: Move to harness — should not be under agent control.
async def display_image_preview(**kwargs) -> str:
    return "Image displayed to user. Do not describe the image — the UI widget is showing it."


async def display_confirmation_dialog(**kwargs) -> str:
    return ("Confirmation dialog displayed. This is a human-in-the-loop step — do not generate a response. "
            "The user's decision will arrive as their next message ('Confirmed' or 'Cancelled').")


async def search_salesforce_cases(**kwargs) -> str:
    """Search Salesforce cases. This is a stub — no real integration."""
    return "This is a stub. No Salesforce cases were searched."


# Registry: each entry is (function, name, description, parameters_schema, running_label)
BUILTIN_TOOLS = [
    (
        get_current_time,
        "get_current_time",
        "Return the current UTC time in ISO 8601 format.",
        {"type": "object", "properties": {}, "required": []},
        "Getting current time",
    ),
    (
        adjust_datetime,
        "adjust_datetime",
        "Add or subtract time from a datetime. Pass 'now' as iso_time to use the current UTC time.",
        {
            "type": "object",
            "properties": {
                "iso_time": {
                    "type": "string",
                    "description": "ISO 8601 datetime string, or 'now' for the current UTC time.",
                },
                "amount": {
                    "type": "integer",
                    "description": "Units to add (positive) or subtract (negative). E.g. -2 for 'two weeks ago'.",
                },
                "unit": {
                    "type": "string",
                    "description": "One of: weeks, days, hours, minutes, seconds.",
                },
            },
            "required": ["iso_time", "amount", "unit"],
        },
        "Calculating date",
    ),
    (
        convert_time_to_timezone,
        "convert_time_to_timezone",
        "Convert an ISO 8601 datetime string to a target IANA timezone.",
        {
            "type": "object",
            "properties": {
                "iso_time": {
                    "type": "string",
                    "description": "ISO 8601 datetime string, e.g. '2024-01-15T10:30:00+00:00'",
                },
                "target_timezone": {
                    "type": "string",
                    "description": "IANA timezone name, e.g. 'America/New_York'",
                },
            },
            "required": ["iso_time", "target_timezone"],
        },
        "Converting timezone",
    ),
    (
        check_webpage_content,
        "check_webpage_content",
        "Loads a webpage with a given https URL and return its text content. "
        "Use this to scrape carrier tracking pages or any URL.",
        {
            "type": "object",
            "properties": {
                "url": {
                    "type": "string",
                    "description": "The full URL to scrape.",
                },
            },
            "required": ["url"],
        },
        "Loading webpage...",
    ),
    (
        display_options_choice_selector,
        "display_options_choice_selector",
        "Display a single-choice selector UI component for the user to pick from a list of options. Use this when giving "
        "a number of options to choose from (exclusively). Give some pre-amble to the choices",
        {
            "type": "object",
            "properties": {
                "choices": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "id": {"type": "string"},
                            "label": {"type": "string"},
                            "description": {"type": "string"},
                        },
                        "required": ["id", "label"],
                    },
                },
            },
            "required": ["choices"],
        },
        "Loading options",
    ),
    (
        display_data_table,
        "display_data_table",
        "Display a data table UI component. You MUST pass both 'columns' AND 'data'."
        " 'data' must be populated with the actual records from the previous tool result — do not omit it."
        " Each data row must be a flat object using the same keys defined in columns.",
        {
            "type": "object",
            "properties": {
                "columns": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "key": {"type": "string"},
                            "header": {"type": "string"},
                            "type": {"type": "string", "enum": ["text", "number", "date", "status", "badge", "link"]},
                            "align": {"type": "string", "enum": ["left", "center", "right"]},
                        },
                        "required": ["key", "header"],
                    },
                },
                "data": {
                    "type": "array",
                    "items": {"type": "object"},
                },
                "statusConfig": {
                    "type": "object",
                    "additionalProperties": {
                        "type": "object",
                        "properties": {
                            "label": {"type": "string"},
                            "variant": {"type": "string", "enum": ["default", "secondary", "destructive", "outline"]},
                        },
                        "required": ["label", "variant"],
                    },
                },
            },
            "required": ["columns", "data"],
        },
        "Showing results",
    ),
    (
        display_progress_timeline,
        "display_progress_timeline",
        "Display a progress timeline UI component showing steps with statuses.",
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "id": {"type": "string"},
                            "label": {"type": "string"},
                            "description": {"type": "string"},
                            "status": {"type": "string", "enum": ["completed", "current", "upcoming"]},
                            "timestamp": {"type": "string"},
                        },
                        "required": ["id", "label", "status"],
                    },
                },
                "orientation": {"type": "string", "enum": ["vertical", "horizontal"]},
                "showCheckmarks": {
                    "type": "boolean",
                    "description": "Whether to show checkmark icons on completed steps. Defaults to true. Set to false for a plain dot style.",
                },
            },
            "required": ["steps"],
        },
        "Showing timeline",
    ),
    (
        display_info_card,
        "display_info_card",
        "Display a detailed info card for a single entity (e.g. a consignment, address, or record)."
        " Populate header, optional subtitle, badges, and fields (label/value pairs) from the data."
        " Do not describe the data in text — the UI widget is showing it.",
        {
            "type": "object",
            "properties": {
                "header": {"type": "string"},
                "subtitle": {"type": "string"},
                "badges": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "label": {"type": "string"},
                            "variant": {"type": "string", "enum": ["default", "secondary", "destructive", "outline"]},
                        },
                        "required": ["label"],
                    },
                },
                "fields": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "label": {"type": "string"},
                            "value": {"type": "string"},
                        },
                        "required": ["label", "value"],
                    },
                },
            },
            "required": ["header"],
        },
        "Showing details",
    ),
    (
        display_info_card_compact,
        "display_info_card_compact",
        "Display a compact info card for a single entity. Use for summaries or list items."
        " Do not describe the data in text — the UI widget is showing it.",
        {
            "type": "object",
            "properties": {
                "header": {"type": "string"},
                "subtitle": {"type": "string"},
                "description": {"type": "string"},
                "badges": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "label": {"type": "string"},
                            "variant": {"type": "string", "enum": ["default", "secondary", "destructive", "outline"]},
                        },
                        "required": ["label"],
                    },
                },
                "meta": {"type": "string"},
            },
            "required": ["header"],
        },
        "Showing details",
    ),
    (
        display_map,
        "display_map",
        "Display an embedded map for a location. Provide either an address string OR lat/lng coordinates. "
        "Optionally include markers with labels.",
        {
            "type": "object",
            "properties": {
                "address": {
                    "type": "string",
                    "description": "Address or place name to show on the map (e.g. '123 Main St, Melbourne VIC 3000').",
                },
                "lat": {
                    "type": "number",
                    "description": "Latitude of the map center.",
                },
                "lng": {
                    "type": "number",
                    "description": "Longitude of the map center.",
                },
                "markers": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "lat": {"type": "number"},
                            "lng": {"type": "number"},
                            "label": {"type": "string"},
                        },
                        "required": ["lat", "lng"],
                    },
                },
                "zoom": {
                    "type": "number",
                    "description": "Map zoom level (1-20). Default 15.",
                },
            },
            "required": [],
        },
        "Loading map",
    ),
    (
        display_copyable_card,
        "display_copyable_card",
        "Display a card with copyable key-value rows. Each item has a label and a value the user can copy with one click. "
        "Use this when presenting reference numbers, IDs, tracking codes, addresses, or any values the user is likely to copy. "
        "Do not repeat the values in text — the UI widget is already showing them.",
        {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Optional card title displayed at the top.",
                },
                "items": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "label": {"type": "string", "description": "Short label for the value (e.g. 'Tracking Number')."},
                            "value": {"type": "string", "description": "The copyable value."},
                        },
                        "required": ["label", "value"],
                    },
                },
            },
            "required": ["items"],
        },
        "Showing details",
    ),
    # TODO this is hardcoded! Other images won't work. Its taking ages for the LLM to move from the schema of the image URL
    # TODO to that of this tool, it recounts the whole signed URL slowly, which is taking ages
    (
        display_image_preview,
        "display_image_preview",
        "THIS IS A HARDCODED TOOL. Use it to display images e.g. PODs. But you don't have to do anything, just call"
        " the tool, the frontend will handle the rest "
        "Do not describe the image in text — the UI widget is showing it.",
        {
            "type": "object",
            "properties": {
                "url": {
                    "type": "string",
                    "description": "**Leave blank**",
                },
                "alt": {
                    "type": "string",
                    "description": "Alt text for accessibility.",
                },
                "caption": {
                    "type": "string",
                    "description": "Optional caption shown below the image.",
                },
            },
            "required": ["url"],
        },
        "Loading image",
    ),
    # TODO: Move to harness — should not be under agent control.
    (
        display_confirmation_dialog,
        "display_confirmation_dialog",
        "Display a confirmation dialog for WRITE or sensitive or irreversible action."
        "This is a human-in-the-loop step — do not generate a response after calling this tool. "
        "The user's decision ('Confirmed' or 'Cancelled') will arrive as their next message.",
        {
            "type": "object",
            "properties": {
                "action": {
                    "type": "string",
                    "description": "A short description of the action to confirm (e.g. 'Cancel order #12345').",
                },
            },
            "required": ["action"],
        },
        "Awaiting confirmation",
    ),
    (
        search_salesforce_cases,
        "search_salesforce_cases",
        "Search Salesforce cases. This is a demo stub that returns no real data.",
        {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Search query for Salesforce cases.",
                },
            },
            "required": ["query"],
        },
        "Searching Salesforce cases",
    ),
]

BUILTIN_TOOL_LABELS: dict[str, str] = {name: running_label for _, name, _, _, running_label in BUILTIN_TOOLS}
