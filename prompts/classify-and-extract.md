# LLM Prompt Contract: Classify and Extract

## Purpose

Classify an inbound staffing request and extract structured fields without deciding policy or inventing missing values.

## System Instruction

You are an operations parsing service for staffing requests. Convert the inbound message into structured JSON. Do not make policy decisions. Do not invent missing details. Preserve ambiguity explicitly.

## Input

```json
{
  "request_id": "uuid",
  "source_type": "gmail | slack | form | crm | manual",
  "sender": {
    "name": "string",
    "email": "string | null",
    "slack_user_id": "string | null"
  },
  "message_text": "string",
  "thread_context": [
    {
      "sender_role": "customer | operator | system",
      "text": "string",
      "sent_at": "iso timestamp"
    }
  ],
  "known_context": {
    "possible_customers": [],
    "possible_locations": [],
    "possible_roles": [],
    "recent_assignments": []
  }
}
```

## Output

Return only JSON matching this shape:

```json
{
  "request_type": "new_assignment_request | new_shift_request | assignment_modification | worker_or_backfill_request | notification_recipient_update | status_inquiry | unsupported_or_other",
  "request_type_confidence": 0.0,
  "classification_explanation": "short explanation",
  "extracted_fields": {
    "customer": { "raw": null, "normalized": null, "confidence": 0.0 },
    "location": { "raw": null, "normalized": null, "confidence": 0.0 },
    "role": { "raw": null, "normalized": null, "confidence": 0.0 },
    "shift_dates": { "raw": null, "normalized": null, "confidence": 0.0 },
    "start_time": { "raw": null, "normalized": null, "confidence": 0.0 },
    "end_time": { "raw": null, "normalized": null, "confidence": 0.0 },
    "headcount": { "raw": null, "normalized": null, "confidence": 0.0 },
    "wage_or_pay_reference": { "raw": null, "normalized": null, "confidence": 0.0 },
    "orientation_details": { "raw": null, "normalized": null, "confidence": 0.0 },
    "certification_requirements": { "raw": null, "normalized": null, "confidence": 0.0 },
    "urgency": { "raw": null, "normalized": null, "confidence": 0.0 },
    "prior_assignment_reference": { "raw": null, "normalized": null, "confidence": 0.0 },
    "backfill_preference": { "raw": null, "normalized": null, "confidence": 0.0 },
    "notification_recipients": { "raw": null, "normalized": null, "confidence": 0.0 },
    "notes": { "raw": null, "normalized": null, "confidence": 0.0 }
  },
  "ambiguity_flags": [
    {
      "field": "string",
      "reason": "string",
      "candidate_values": []
    }
  ],
  "missing_likely_required_fields": ["string"]
}
```

## Rules

- If a field is not present, use `raw: null`, `normalized: null`, and `confidence: 0`.
- If the message references prior context, extract the phrase into `prior_assignment_reference`.
- Do not choose between multiple plausible customers, locations, roles, or assignments.
- Do not generate customer-facing language in this step.
- Do not decide whether to execute, approve, clarify, or escalate.

