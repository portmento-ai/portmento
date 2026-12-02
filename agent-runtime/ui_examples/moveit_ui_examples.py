MOVEIT_UI_EXAMPLES = """
---BEGIN LIST_WITH_CARDS_EXAMPLE---
[
  {{ "beginRendering": {{ "surfaceId": "default", "root": "root-col", "styles": {{ "primaryColor": "#0D1B2A", "font": "IBM Plex Sans" }} }} }},
  {{ "surfaceUpdate": {{
    "surfaceId": "default",
    "components": [
      {{ "id": "root-col", "component": {{ "Column": {{ "children": {{ "explicitList": ["list-heading", "item-list"] }} }} }} }},
      {{ "id": "list-heading", "component": {{ "Text": {{ "usageHint": "h1", "text": {{ "literalString": "Consignments" }} }} }} }},
      {{ "id": "item-list", "component": {{ "List": {{ "direction": "vertical", "children": {{ "template": {{ "componentId": "item-card", "dataBinding": "/items" }} }} }} }} }},
      {{ "id": "item-card", "component": {{ "Card": {{ "child": "item-row" }} }} }},
      {{ "id": "item-row", "component": {{ "Row": {{ "children": {{ "explicitList": ["item-primary", "item-secondary", "item-value"] }} }} }} }},
      {{ "id": "item-primary", "weight": 2, "component": {{ "Column": {{ "children": {{ "explicitList": ["item-title", "item-subtitle"] }} }} }} }},
      {{ "id": "item-title", "component": {{ "Text": {{ "usageHint": "h3", "text": {{ "path": "title" }} }} }} }},
      {{ "id": "item-subtitle", "component": {{ "Text": {{ "text": {{ "path": "subtitle" }} }} }} }},
      {{ "id": "item-secondary", "weight": 1, "component": {{ "Text": {{ "text": {{ "path": "meta" }} }} }} }},
      {{ "id": "item-value", "weight": 1, "component": {{ "Text": {{ "usageHint": "h3", "text": {{ "path": "value" }} }} }} }}
    ]
  }} }},
  {{ "dataModelUpdate": {{
    "surfaceId": "default",
    "path": "/",
    "contents": [
      {{ "key": "items", "valueMap": [
        {{ "key": "0", "valueMap": [
          {{ "key": "title", "valueString": "AUST0091" }},
          {{ "key": "subtitle", "valueString": "StarTrack Road Express" }},
          {{ "key": "meta", "valueString": "27/02/2025" }},
          {{ "key": "value", "valueString": "$94.42" }}
        ] }},
        {{ "key": "1", "valueMap": [
          {{ "key": "title", "valueString": "AUST0094" }},
          {{ "key": "subtitle", "valueString": "Allied Express" }},
          {{ "key": "meta", "valueString": "27/02/2025" }},
          {{ "key": "value", "valueString": "$48.10" }}
        ] }}
      ] }}
    ]
  }} }}
]
---END LIST_WITH_CARDS_EXAMPLE---

---BEGIN KEY_VALUE_DETAIL_EXAMPLE---
[
  {{ "beginRendering": {{ "surfaceId": "default", "root": "root-col", "styles": {{ "primaryColor": "#0D1B2A", "font": "IBM Plex Sans" }} }} }},
  {{ "surfaceUpdate": {{
    "surfaceId": "default",
    "components": [
      {{ "id": "root-col", "component": {{ "Column": {{ "children": {{ "explicitList": ["detail-header", "detail-card"] }} }} }} }},
      {{ "id": "detail-header", "component": {{ "Row": {{ "children": {{ "explicitList": ["detail-title", "detail-badge"] }} }} }} }},
      {{ "id": "detail-title", "component": {{ "Text": {{ "usageHint": "h1", "text": {{ "path": "/title" }} }} }} }},
      {{ "id": "detail-badge", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/status" }} }} }} }},
      {{ "id": "detail-card", "component": {{ "Card": {{ "child": "fields-col" }} }} }},
      {{ "id": "fields-col", "component": {{ "Column": {{ "children": {{ "explicitList": ["field-0", "field-1", "field-2", "field-3"] }} }} }} }},
      {{ "id": "field-0", "component": {{ "Row": {{ "children": {{ "explicitList": ["field-0-label", "field-0-value"] }} }} }} }},
      {{ "id": "field-0-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/fields/0/label" }} }} }} }},
      {{ "id": "field-0-value", "component": {{ "Text": {{ "text": {{ "path": "/fields/0/value" }} }} }} }},
      {{ "id": "field-1", "component": {{ "Row": {{ "children": {{ "explicitList": ["field-1-label", "field-1-value"] }} }} }} }},
      {{ "id": "field-1-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/fields/1/label" }} }} }} }},
      {{ "id": "field-1-value", "component": {{ "Text": {{ "text": {{ "path": "/fields/1/value" }} }} }} }},
      {{ "id": "field-2", "component": {{ "Row": {{ "children": {{ "explicitList": ["field-2-label", "field-2-value"] }} }} }} }},
      {{ "id": "field-2-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/fields/2/label" }} }} }} }},
      {{ "id": "field-2-value", "component": {{ "Text": {{ "text": {{ "path": "/fields/2/value" }} }} }} }},
      {{ "id": "field-3", "component": {{ "Row": {{ "children": {{ "explicitList": ["field-3-label", "field-3-value"] }} }} }} }},
      {{ "id": "field-3-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/fields/3/label" }} }} }} }},
      {{ "id": "field-3-value", "component": {{ "Text": {{ "text": {{ "path": "/fields/3/value" }} }} }} }}
    ]
  }} }},
  {{ "dataModelUpdate": {{
    "surfaceId": "default",
    "path": "/",
    "contents": [
      {{ "key": "title", "valueString": "AUST0091" }},
      {{ "key": "status", "valueString": "IN TRANSIT" }},
      {{ "key": "fields", "valueMap": [
        {{ "key": "0", "valueMap": [ {{ "key": "label", "valueString": "CARRIER" }}, {{ "key": "value", "valueString": "StarTrack Road Express" }} ] }},
        {{ "key": "1", "valueMap": [ {{ "key": "label", "valueString": "DESPATCH DATE" }}, {{ "key": "value", "valueString": "27/02/2025" }} ] }},
        {{ "key": "2", "valueMap": [ {{ "key": "label", "valueString": "FREIGHT COST" }}, {{ "key": "value", "valueString": "$94.42" }} ] }},
        {{ "key": "3", "valueMap": [ {{ "key": "label", "valueString": "TOTAL WEIGHT" }}, {{ "key": "value", "valueString": "21.00 KG" }} ] }}
      ] }}
    ]
  }} }}
]
---END KEY_VALUE_DETAIL_EXAMPLE---

---BEGIN SUMMARY_STATS_EXAMPLE---
[
  {{ "beginRendering": {{ "surfaceId": "default", "root": "root-row", "styles": {{ "primaryColor": "#0D1B2A", "font": "IBM Plex Sans" }} }} }},
  {{ "surfaceUpdate": {{
    "surfaceId": "default",
    "components": [
      {{ "id": "root-row", "component": {{ "Row": {{ "children": {{ "explicitList": ["stat-0", "stat-1", "stat-2", "stat-3"] }} }} }} }},
      {{ "id": "stat-0", "component": {{ "Card": {{ "child": "stat-0-inner" }} }} }},
      {{ "id": "stat-0-inner", "component": {{ "Column": {{ "children": {{ "explicitList": ["stat-0-label", "stat-0-value"] }} }} }} }},
      {{ "id": "stat-0-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/stats/0/label" }} }} }} }},
      {{ "id": "stat-0-value", "component": {{ "Text": {{ "usageHint": "h2", "text": {{ "path": "/stats/0/value" }} }} }} }},
      {{ "id": "stat-1", "component": {{ "Card": {{ "child": "stat-1-inner" }} }} }},
      {{ "id": "stat-1-inner", "component": {{ "Column": {{ "children": {{ "explicitList": ["stat-1-label", "stat-1-value"] }} }} }} }},
      {{ "id": "stat-1-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/stats/1/label" }} }} }} }},
      {{ "id": "stat-1-value", "component": {{ "Text": {{ "usageHint": "h2", "text": {{ "path": "/stats/1/value" }} }} }} }},
      {{ "id": "stat-2", "component": {{ "Card": {{ "child": "stat-2-inner" }} }} }},
      {{ "id": "stat-2-inner", "component": {{ "Column": {{ "children": {{ "explicitList": ["stat-2-label", "stat-2-value"] }} }} }} }},
      {{ "id": "stat-2-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/stats/2/label" }} }} }} }},
      {{ "id": "stat-2-value", "component": {{ "Text": {{ "usageHint": "h2", "text": {{ "path": "/stats/2/value" }} }} }} }},
      {{ "id": "stat-3", "component": {{ "Card": {{ "child": "stat-3-inner" }} }} }},
      {{ "id": "stat-3-inner", "component": {{ "Column": {{ "children": {{ "explicitList": ["stat-3-label", "stat-3-value"] }} }} }} }},
      {{ "id": "stat-3-label", "component": {{ "Text": {{ "usageHint": "label", "text": {{ "path": "/stats/3/label" }} }} }} }},
      {{ "id": "stat-3-value", "component": {{ "Text": {{ "usageHint": "h2", "text": {{ "path": "/stats/3/value" }} }} }} }}
    ]
  }} }},
  {{ "dataModelUpdate": {{
    "surfaceId": "default",
    "path": "/",
    "contents": [
      {{ "key": "stats", "valueMap": [
        {{ "key": "0", "valueMap": [ {{ "key": "label", "valueString": "FREIGHT COST" }}, {{ "key": "value", "valueString": "$1,186.98" }} ] }},
        {{ "key": "1", "valueMap": [ {{ "key": "label", "valueString": "CONSIGNMENTS" }}, {{ "key": "value", "valueString": "29" }} ] }},
        {{ "key": "2", "valueMap": [ {{ "key": "label", "valueString": "TOTAL WEIGHT" }}, {{ "key": "value", "valueString": "203.00 KG" }} ] }},
        {{ "key": "3", "valueMap": [ {{ "key": "label", "valueString": "NOT READY" }}, {{ "key": "value", "valueString": "4" }} ] }}
      ] }}
    ]
  }} }}
]
---END SUMMARY_STATS_EXAMPLE---
"""