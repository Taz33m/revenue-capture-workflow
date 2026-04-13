# n8n Workflow Specification

## Design Principles

- Keep workflows small and composable.
- Use sub-workflows for reusable steps.
- Write durable state to application Postgres after every meaningful step.
- Use n8n executions for orchestration and debugging, not as the source of truth.
- Route all failures through a shared error workflow.
- Stamp executions with request ID, customer, source channel, and automation tier using custom execution data.

## Top-Level Workflows

### `intake_email_gmail`

Purpose: Poll or receive Gmail inbox messages and create or append request messages.

Trigger: Gmail trigger or Intake Gateway webhook.

Key steps:

- Normalize sender, subject, body, attachments, and thread ID.
- Detect duplicates by source message ID.
- Create `request_messages` row.
- Create or link `requests` row.
- Call `request_router`.

Output:

- `request_id`
- `message_id`
- `source_thread_id`

### `intake_slack`

Purpose: Receive Slack app events and route staffing-related messages.

Trigger: Slack trigger or Slack Events API webhook.

Key steps:

- Verify event source and ignore bot echoes.
- Normalize channel, user, text, files, and thread timestamp.
- Detect retries and duplicate event IDs.
- Create or link request.
- Call `request_router`.

Output:

- `request_id`
- `message_id`
- `slack_thread_ts`

### `intake_form_webhook`

Purpose: Ingest structured or semi-structured web form requests.

Trigger: Production webhook.

Key steps:

- Validate payload shape.
- Normalize fields into request message format.
- Store raw payload.
- Call `request_router`.

Output:

- `request_id`
- `message_id`

### `intake_crm_webhook`

Purpose: Ingest CRM notes or labor request webhooks.

Trigger: Production webhook.

Key steps:

- Validate CRM signature if available.
- Normalize account, contact, note body, and linked opportunity or account.
- Store source IDs.
- Call `request_router`.

Output:

- `request_id`
- `message_id`

### `manual_intake_submission`

Purpose: Accept operator-pasted requests from the admin UI.

Trigger: Admin API webhook.

Key steps:

- Store operator actor ID.
- Create request with source type `manual`.
- Call `request_router`.

Output:

- `request_id`
- `message_id`

### `request_router`

Purpose: Run the core understanding and decision pipeline.

Trigger: Called by intake workflows or clarification reply workflows.

Key steps:

- Call `normalize_message`.
- Call `classify_request`.
- Call `extract_entities`.
- Call `resolve_context`.
- Call `validate_request`.
- Call `decide_automation_tier`.
- Route to plan builder, clarification, approval, exception, or execution.

Output:

- `request_id`
- `automation_tier`
- `current_status`

### `approval_action_handler`

Purpose: Process operator actions from the admin UI.

Trigger: Admin API webhook.

Key steps:

- Validate actor permissions.
- Record approval, rejection, edit, escalation, or override.
- Re-run validation if fields changed.
- Dispatch connector job if approved.
- Write audit event.

Output:

- `request_id`
- `decision`
- `next_status`

### `customer_reply_reingest`

Purpose: Continue a request after a customer answers a clarification.

Trigger: Gmail, Slack, or webhook intake detects an existing thread.

Key steps:

- Link message to existing request.
- Merge reply context.
- Call `request_router`.

Output:

- `request_id`
- `next_status`

### `connector_executor`

Purpose: Execute approved downstream actions.

Trigger: Connector job created or approved.

Key steps:

- Load connector job by ID.
- Verify idempotency key.
- Call downstream create/update/send action.
- Record downstream IDs.
- Mark job succeeded, failed, or needs retry.
- Write audit event.
- Send confirmation if policy allows.

Output:

- `connector_job_id`
- `execution_status`
- `downstream_record_id`

### `sla_monitor`

Purpose: Identify stale requests and escalation risks.

Trigger: Scheduled cron.

Key steps:

- Query requests past SLA thresholds.
- Notify owner or escalation channel.
- Update SLA timer records.
- Write audit events.

Output:

- `stale_request_count`
- `notifications_sent`

### `error_handler`

Purpose: Centralize workflow error handling.

Trigger: n8n error workflow.

Key steps:

- Extract workflow name, execution ID, node, and error message.
- Attach request ID if present.
- Write audit event.
- Mark related job or request as failed when appropriate.
- Notify ops or engineering channel.

Output:

- `error_event_id`
- `request_id`

## Reusable Sub-Workflows

### `normalize_message`

Input:

- Raw channel payload
- Existing request ID if known

Output:

- Normalized message text
- Sender metadata
- Thread metadata
- Attachment refs

### `classify_request`

Input:

- Request ID
- Normalized text
- Recent thread context

Output:

- Request type
- Confidence
- Explanation
- Model version

### `extract_entities`

Input:

- Request ID
- Normalized text
- Request type
- Thread context

Output:

- Extracted fields
- Raw field values
- Confidence per field
- Ambiguity flags

### `resolve_context`

Input:

- Extracted fields
- Sender metadata
- Customer/account hints
- Prior request context

Output:

- Resolved entities
- Candidate rankings
- Unresolved references

### `validate_request`

Input:

- Extracted fields
- Resolved entities
- Current assignment state if relevant

Output:

- Blocking errors
- Warnings
- Informational notes
- Required clarification fields

### `decide_automation_tier`

Input:

- Classification
- Extraction confidence
- Validation output
- Policy flags

Output:

- Automation tier
- Approval requirement
- Downstream mutation eligibility
- Customer-contact eligibility
- Reason codes

### `build_assignment_plan`

Input:

- Validated canonical request
- Resolved entities

Output:

- Assignment plan
- Assumptions summary
- Execution readiness

### `build_change_plan`

Input:

- Validated change request
- Target assignment state

Output:

- Change plan
- Before/after diff
- Risk flags
- Execution steps

### `draft_clarification`

Input:

- Missing fields
- Ambiguity flags
- Customer context

Output:

- Clarification plan
- Suggested outbound message

### `route_exception`

Input:

- Request state
- Blocking errors
- Ambiguity flags
- Raw message

Output:

- Exception case
- Recommended next action
- Suggested internal summary

## Workflow Promotion

Store exported workflow JSON under `n8n/workflows`.

Promotion process:

- Export from local or staging n8n.
- Commit workflow JSON.
- Import into staging.
- Validate with test payloads.
- Publish to production.

## Failure Handling Requirements

- Duplicate source messages must not create duplicate requests.
- Duplicate connector jobs must not create duplicate downstream records.
- Failed LLM calls should retry with bounded attempts.
- Failed connector calls should retry only when idempotency is available.
- Unknown failures should create an exception case or engineering alert.
- Every failure must produce an audit event.

