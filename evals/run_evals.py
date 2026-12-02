#!/usr/bin/env python3

import csv
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CSV_PATH = "afs_evals.csv"
OUTPUT_CSV_PATH = "afs_evals_results.csv"
CHAT_URL = "http://127.0.0.1:8000/v1/chat"
SESSION_URL_BASE = "http://localhost:8080/v1/chat-sessions"
CHAT_BEARER_TOKEN = os.environ["PORTMENTO_EVAL_TOKEN"]
CHAT_COMPANY_ID = "99f995d1-5034-47ec-a2e0-5963277c7f43"
SESSION_TENANT_ID = "IqTkcjJqERloePjUmX8h4"
SHARED_SESSION_ID = None
DELAY_SECONDS = 0.0
TIMEOUT_SECONDS = 60.0
SKIP_FILLED_ROWS = False

DERIVED_COLUMNS = [
    "Prompt sent",
    "Session ID",
    "Run Count",
    "Last Run ID",
    "Last Run Status",
    "Last Run Model",
    "Tool Call Count",
    "Tool Names",
    "Tool Error Count",
    "Tool Errors",
    "Session Summary",
    "Session Metadata",
    "Session Created At",
    "Session Updated At",
    "Error",
]


def build_headers(bearer_token: str) -> dict[str, str]:
    return {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": f"Bearer {bearer_token}",
        "X-Company-Id": CHAT_COMPANY_ID,
        "portmento-key": "pk_live_test_key_001",
    }


def build_session_headers() -> dict[str, str]:
    return {
        "Accept": "application/json",
        "Tenant-Id": SESSION_TENANT_ID,
    }


def request_json(
        url: str,
        *,
        method: str,
        headers: dict[str, str],
        payload: dict[str, Any] | None,
        timeout: float,
) -> dict[str, Any]:
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            body = response.read().decode("utf-8")
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"{method} {url} failed with {exc.code}: {body}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"{method} {url} failed: {exc.reason}") from exc


def iso_from_epoch(value: Any) -> str:
    if value in (None, "", 0):
        return ""
    try:
        return datetime.fromtimestamp(float(value), tz=timezone.utc).isoformat()
    except (TypeError, ValueError, OSError):
        return str(value)


def compact_json(value: Any) -> str:
    if value in (None, "", [], {}):
        return ""
    return json.dumps(value, ensure_ascii=True, separators=(",", ":"))


def pretty_json(value: Any) -> str:
    if value in (None, "", [], {}):
        return ""
    return json.dumps(value, ensure_ascii=True, indent=2)


def build_prompt(row: dict[str, str]) -> str:
    scenario = (row.get("Senario") or "").strip()
    persona = (row.get("Persona") or "").strip()
    test = (row.get("Test") or "").strip()

    if test and not scenario and not persona:
        return test

    parts = []
    if scenario:
        parts.append(f"Scenario: {scenario}")
    if persona:
        parts.append(f"Persona: {persona}")
    if test:
        parts.append(f"Task: {test}")

    return "\n".join(parts).strip()


def extract_tool_names(runs: list[dict[str, Any]]) -> list[str]:
    names: list[str] = []
    for run in runs:
        for tool in run.get("tools") or []:
            name = tool.get("tool_name")
            if name and name not in names:
                names.append(name)
    return names


def count_tool_calls(runs: list[dict[str, Any]]) -> int:
    return sum(len(run.get("tools") or []) for run in runs)


def extract_tool_errors(runs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    errors: list[dict[str, Any]] = []
    for run in runs:
        for tool in run.get("tools") or []:
            if tool.get("tool_call_error"):
                errors.append(
                    {
                        "tool_name": tool.get("tool_name"),
                        "tool_args": tool.get("tool_args"),
                        "result": tool.get("result"),
                    }
                )
    return errors


def extract_display_tool_args(runs: list[dict[str, Any]]) -> str:
    for run in reversed(runs):
        for tool in reversed(run.get("tools") or []):
            tool_name = str(tool.get("tool_name") or "")
            if tool_name.startswith("display_") and tool.get("tool_args") not in (None, "", [], {}):
                return pretty_json(tool.get("tool_args"))
    return ""


def update_row_from_session(
        row: dict[str, str],
        prompt: str,
        chat_response: dict[str, Any],
        session_response: dict[str, Any],
) -> None:
    session_payload = session_response.get("payload") or session_response
    runs = session_payload.get("runs") or []
    last_run = runs[-1] if runs else {}
    tool_names = extract_tool_names(runs)
    tool_errors = extract_tool_errors(runs)
    display_tool_args = extract_display_tool_args(runs)
    model_response = str(chat_response.get("response") or "")
    if display_tool_args:
        model_response = display_tool_args

    row["Prompt sent"] = prompt
    row["Session ID"] = str(
        chat_response.get("session_id")
        or session_payload.get("sessionId")
        or ""
    )
    row["Model response"] = model_response
    row["Api response"] = compact_json(last_run)
    row["Tools called"] = ", ".join(tool_names)
    row["Run Count"] = str(len(runs))
    row["Last Run ID"] = str(last_run.get("run_id") or "")
    row["Last Run Status"] = str(last_run.get("status") or "")
    row["Last Run Model"] = str(last_run.get("model") or "")
    row["Tool Call Count"] = str(count_tool_calls(runs))
    row["Tool Names"] = compact_json(tool_names)
    row["Tool Error Count"] = str(len(tool_errors))
    row["Tool Errors"] = compact_json(tool_errors)
    row["Session Summary"] = str(session_payload.get("summary") or "")
    row["Session Metadata"] = compact_json(session_payload.get("metadata"))
    row["Session Created At"] = iso_from_epoch(session_payload.get("createdAt"))
    row["Session Updated At"] = iso_from_epoch(session_payload.get("updatedAt"))
    row["Error"] = ""


def ensure_columns(fieldnames: list[str]) -> list[str]:
    result = list(fieldnames)
    for column in DERIVED_COLUMNS:
        if column not in result:
            result.append(column)
    return result


def load_rows(csv_path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames is None:
            raise ValueError(f"{csv_path} is missing a header row")
        rows = list(reader)
        return reader.fieldnames, rows


def write_rows(csv_path: Path, fieldnames: list[str], rows: list[dict[str, str]]) -> None:
    with csv_path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def main() -> int:
    csv_path = Path(CSV_PATH)
    output_path = Path(OUTPUT_CSV_PATH)

    fieldnames, rows = load_rows(csv_path)
    fieldnames = ensure_columns(fieldnames)
    chat_headers = build_headers(CHAT_BEARER_TOKEN)
    session_headers = build_session_headers()
    shared_session_id = SHARED_SESSION_ID

    for index, row in enumerate(rows, start=1):
        prompt = build_prompt(row)

        if SKIP_FILLED_ROWS and (row.get("Model response") or "").strip():
            print(f"[{index}/{len(rows)}] skipped filled row", file=sys.stderr)
            continue

        if not prompt:
            row["Error"] = "Skipped: no prompt could be built from Senario/Persona/Test"
            print(f"[{index}/{len(rows)}] skipped empty row", file=sys.stderr)
            continue

        payload: dict[str, Any] = {"prompt": prompt}
        if shared_session_id:
            payload["session_id"] = shared_session_id

        try:
            chat_response = request_json(
                CHAT_URL,
                method="POST",
                headers=chat_headers,
                payload=payload,
                timeout=TIMEOUT_SECONDS,
            )
            session_id = str(chat_response.get("session_id") or "")
            if not session_id:
                raise RuntimeError(f"Chat response missing session_id: {chat_response}")

            session_response = request_json(
                f"{SESSION_URL_BASE.rstrip('/')}/{session_id}",
                method="GET",
                headers={k: v for k, v in session_headers.items() if k.lower() != "content-type"},
                payload=None,
                timeout=TIMEOUT_SECONDS,
            )
            update_row_from_session(row, prompt, chat_response, session_response)
            print(f"[{index}/{len(rows)}] processed session {session_id}", file=sys.stderr)
        except Exception as exc:
            row["Prompt sent"] = prompt
            row["Error"] = str(exc)
            print(f"[{index}/{len(rows)}] error: {exc}", file=sys.stderr)

        write_rows(output_path, fieldnames, rows)

        if DELAY_SECONDS > 0 and index < len(rows):
            time.sleep(DELAY_SECONDS)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
