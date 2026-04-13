# Product Requirements Document: Revenue Capture Agent

## 1. Executive Summary

Revenue Capture Agent is an internal operations automation product that converts messy inbound staffing requests into validated, action-ready assignment workflows.

It takes customer labor demand from email, Slack, forms, CRM notes, and other intake channels, then turns that demand into one of four clean operational outcomes:

- A launch-ready new assignment or shift plan
- A validated change plan for an existing assignment
- A minimal clarification request
- An exception case routed to human operators

The product is designed to reduce the manual work between "customer asks for labor" and "the business has a clean, launch-ready staffing action." It is not a chatbot, reporting tool, or analytics dashboard. It is an ops workflow system with AI assistance.

The strongest business case is revenue capture. Faster request intake, faster assignment launch, fewer stalled requests, and fewer manual handoffs all directly support more customer demand making it into live staffing workflows.

## 2. Product Thesis

WorkWhile-like staffing operations appear to have three important realities:

- Customer labor demand arrives in messy, operational language.
- Assignment setup and post-creation changes still contain manual seams.
- Existing systems may already support analysis, forecasting, data access, and shift operations, but inbound demand still needs to be converted into structured action.

Revenue Capture Agent should sit at that conversion point.

The product should not compete with analytics or marketplace optimization systems. It should complement them by becoming the execution layer between inbound demand and assignment operations.

The core thesis:

> The fastest path to operational leverage is not another dashboard. It is a system that turns messy demand into validated staffing actions, asks only the missing questions, and routes only true exceptions to humans.

## 3. Problem Statement

Inbound staffing requests often arrive as:

- Customer emails
- Slack messages from account managers
- Form submissions
- CRM notes
- Repeat requests referencing prior schedules
- Last-minute assignment changes
- Informal post-launch requests

These requests are expensive because humans must manually:

- Interpret unstructured language
- Determine whether the request is new work or a modification
- Resolve customer, location, role, and assignment references
- Translate request language into assignment fields
- Identify missing or ambiguous information
- Ask follow-up questions
- Decide whether the workflow is routine or exception-only
- Re-enter data into downstream systems
- Coordinate status updates across tools

The cost is not just operator time. It also creates:

- Slower time from request to posted demand
- Missed or delayed staffing windows
- Data-entry mistakes
- Inconsistent handling across customers
- Stale requests trapped in inboxes or side channels
- Revenue leakage when legitimate demand is not launched quickly

## 4. Product Vision

Turn every inbound staffing request into a structured, validated, action-ready assignment workflow with minimal human intervention.

The final product should feel like:

- An ops copilot, not a chatbot
- A workflow machine, not a dashboard project
- A revenue capture system, not a reporting layer
- A control plane for labor demand, not a one-off automation

## 5. Goals

### Primary Goals

- Reduce manual ops work required to create or modify assignments.
- Decrease time from inbound request to launch-ready assignment action.
- Increase the percentage of requests that are automatically structured.
- Increase the percentage of routine requests that are executed or prepared without manual re-entry.
- Reduce revenue leakage from stalled, missed, or partially processed requests.
- Standardize intake quality across operators, customers, and channels.

### Secondary Goals

- Create auditable records of interpretation, validation, decisions, and execution.
- Improve consistency in how assignment changes are handled.
- Provide operators with a clear exception queue instead of a messy inbox.
- Improve customer response speed for clarification and confirmation.
- Give leadership visibility into demand capture, turnaround, automation rate, and stale work.

## 6. Non-Goals

The product will not:

- Predict fill rate
- Optimize bonuses
- Replace shift analytics
- Replace worker matching
- Replace SQL or internal data agents
- Make compliance or legal policy decisions without predefined rules
- Fully replace human judgment on novel enterprise requests
- Silently mutate production assignment state based only on model output

## 7. Target Users

### Primary Users

**Marketplace / Ops Managers**

Need clean request queues, structured assignment data, fewer repetitive setup tasks, and fast exception handling.

**Account Managers / Customer Success**

Receive customer requests in messy formats and need rapid turnaround with confidence that the request was captured correctly.

### Secondary Users

**Engineering / Systems Team**

Needs reliable orchestration, maintainable integrations, strong auditability, and safe automation boundaries.

**Leadership**

Cares about turnaround time, throughput, request conversion, error rate, automation rate, and revenue capture.

## 8. Jobs To Be Done

### Job 1

When a customer sends a staffing request in email or Slack, help me convert it into a clean assignment draft without retyping everything manually.

### Job 2

When a customer asks for a change to an existing assignment, handle the routine changes automatically and escalate only the hard cases.

### Job 3

When information is missing, ask only the minimum necessary follow-up questions.

### Job 4

When the system makes a recommendation, show exactly why so an operator can approve or override quickly.

### Job 5

When a request stalls, make it visible before it becomes missed revenue.

## 9. End-State Product Scope

Revenue Capture Agent should support the full request-to-assignment lifecycle:

- Omnichannel intake
- Request classification
- Entity extraction
- Context resolution
- Validation
- Assignment plan generation
- Change plan generation
- Clarification drafting
- Approval routing
- Exception routing
- Downstream execution
- Confirmation messaging
- SLA monitoring
- Audit logging
- Operational reporting

The product should support both new demand and post-launch changes.

## 10. Core Product Flows

### Flow A: New Staffing Request

Example:

> Need 12 forklift operators next Mon-Thu, Tracy warehouse, 6am-2:30pm, same setup as last week but add 2 more people, orientation Sunday.

System behavior:

- Detects the message as a new or copied assignment request.
- Extracts customer, location, role, dates, times, headcount, orientation, and notes.
- Resolves "same setup as last week" against prior assignments or templates.
- Validates required fields and supported workflow.
- Produces an assignment plan with assumptions, confidence, and missing fields if any.
- Routes the plan to auto-execution, approval, clarification, or exception handling.

### Flow B: Assignment Modification

Example:

> For tomorrow's Tracy assignment, bump headcount from 8 to 10 and turn on backfill.

System behavior:

- Identifies candidate target assignments.
- Parses requested changes.
- Builds a before/after diff.
- Checks whether the changes are supported, policy-allowed, or approval-required.
- Produces a change plan.
- Routes to execution, approval, or exception handling.

### Flow C: Missing-Info Loop

Example:

> Can you put up another warehouse shift for Friday?

System behavior:

- Detects missing location, role, shift time, headcount, and template reference.
- Generates the minimum required follow-up.
- Preserves the request timeline.
- Re-enters the workflow when the customer replies.

Example reply draft:

> Happy to. To set this up, I need the location, role, shift start/end time, and headcount. If this should match a prior shift, send that reference and I can use it as the template.

### Flow D: Exception Routing

System routes to exception handling when the request is:

- Low confidence
- Unsupported
- Compliance-sensitive
- Ambiguous across multiple customers or locations
- Multi-week or structurally complex
- Conflicting with current assignment state
- Dependent on a policy decision not encoded in the system

The exception case includes:

- Raw request
- Parsed interpretation
- Confidence flags
- Blocking issues
- Suggested next action
- Suggested customer or internal reply

## 11. Functional Requirements

### 11.1 Omnichannel Intake

The product shall accept inbound requests from:

- Gmail or shared email inboxes
- Slack
- Web forms
- CRM webhooks
- Manual operator paste

Requirements:

- Every request receives a unique intake ID.
- Source channel, sender, thread ID, and raw payload are preserved.
- Attachments are linked and available for parsing or review.
- Multiple messages in the same thread can be linked to the same request.
- Duplicate messages are detected and suppressed.

### 11.2 Request Classification

The system shall classify inbound messages into:

- New assignment request
- New shift request
- Assignment modification
- Worker or backfill-related request
- Notification-recipient update
- Status inquiry
- Unsupported or other

Requirements:

- Return label, confidence, and explanation.
- Route low-confidence classifications to human review.
- Preserve classification version and model version.

### 11.3 Entity Extraction

The system shall extract:

- Customer or company
- Location or site
- Role or position
- Shift date or date range
- Start and end time
- Headcount
- Wage or pay reference
- Orientation details
- Certification or special requirements
- Priority or urgency
- Reference to prior assignment or schedule
- Backfill preference
- Notification recipients
- Notes and special instructions

Requirements:

- Output normalized values and raw extracted values.
- Include confidence per field.
- Highlight ambiguous or conflicting fields.
- Do not invent missing values.

### 11.4 Context Resolution

The system shall resolve phrases such as:

- "same as last week"
- "Tracy site"
- "forklift team"
- "usual Monday schedule"
- "same pay as before"

Requirements:

- Search known customers, locations, roles, prior assignments, and templates.
- Return ranked candidates.
- Choose a candidate only when confidence and policy allow.
- Otherwise, route to human selection or customer clarification.

### 11.5 Validation and Policy Engine

The system shall validate:

- Required fields are present.
- Dates and times are sensible.
- Location exists.
- Role exists.
- Headcount is valid.
- Requested change does not conflict with assignment state.
- Request fits supported workflow.
- Downstream action is allowed.

Validation output must categorize issues as:

- Blocking
- Warning
- Informational

The policy engine must output:

- Automation tier
- Reason codes
- Approval requirement
- Execution eligibility
- Customer-contact eligibility
- Human-readable explanation

### 11.6 Plan Generation

The system shall generate structured plan objects.

Assignment plans include:

- Suggested assignment name
- Customer
- Location
- Position
- Schedule pattern
- Required worker count
- Pay details or pay reference
- Orientation plan
- Notes and requirements
- Assumptions
- Confidence summary

Change plans include:

- Target assignment
- Requested operations
- Before/after diff
- Risk flags
- Approval requirement
- Execution steps

### 11.7 Suggested Communication

The system shall draft:

- Clarification requests
- Confirmation replies
- Internal ops summaries
- Escalation notes

Requirements:

- Tone is concise and operational.
- Assumptions are explicit.
- Replies avoid overpromising.
- Operators can edit before sending.
- Auto-send is allowed only when policy permits.

### 11.8 Approval and Exception Queues

The system shall provide queues for:

- Auto-ready work
- Approval-required work
- Clarification-required work
- Exception-only work
- Stale or SLA-risk work

Requirements:

- Sort and filter by urgency, confidence, customer, age, source, status, and assignee.
- Show raw message and structured interpretation side by side.
- Support approve, reject, edit, clarify, escalate, retry, and resolve actions.
- Track owner and status.

### 11.9 Downstream Execution

The system shall execute approved or policy-allowed actions through connector jobs.

Requirements:

- Connector jobs are idempotent.
- Retries do not create duplicate assignments or duplicate updates.
- Partial failures are visible.
- Execution results are written back to the request timeline.
- Downstream record IDs are stored.
- Confirmation messages are generated after success.

### 11.10 Audit Log

The system shall log:

- Inbound request
- Classification result
- Extraction result
- Context resolution candidates
- Validation results
- Policy decision
- Plan generation
- Human edits
- Approval actions
- Outbound messages
- Downstream execution
- Errors and retries

Requirements:

- Audit events are immutable.
- Human overrides include actor and reason.
- Events are searchable by request ID, customer, assignment ID, and source thread.

## 12. Automation Tiers

### Tier 1: Auto-Execute

Used when:

- Request type is standard.
- Required fields are complete.
- Confidence is high.
- No policy flags are triggered.
- Downstream mutation is safe and supported.

Behavior:

- Generate plan.
- Execute downstream action.
- Send confirmation if communication policy allows.
- Log every step.

### Tier 2: Approval-Required

Used when:

- Request is standard but material.
- Confidence is moderate.
- Request modifies existing assignment state.
- Request references prior context.
- Operator review is required by policy.

Behavior:

- Generate plan or diff.
- Flag assumptions.
- Route to approval queue.
- Execute only after approval.

### Tier 3: Clarification-Required

Used when:

- One or more required fields are missing.
- Customer wording is incomplete.
- Multiple candidate references exist.
- The system can proceed after a small number of answers.

Behavior:

- Generate minimum question set.
- Draft customer reply.
- Wait for response.
- Re-enter workflow with thread context preserved.

### Tier 4: Exception-Only

Used when:

- Confidence is low.
- Workflow is unsupported.
- Request is policy-sensitive.
- Request is structurally complex.
- Customer, schedule, or assignment identity is ambiguous.

Behavior:

- Do not mutate downstream systems.
- Create exception case.
- Suggest next action.
- Route to human owner.

## 13. System Architecture

### 13.1 Architecture Overview

The product architecture is:

- n8n as workflow orchestrator
- LLM service as parser, classifier, ambiguity detector, and drafter
- Postgres as application source of truth
- Next.js as internal ops control plane
- Redis for n8n queue mode
- Object storage or database-backed binary storage for attachments
- Connector layer for downstream systems, Slack, Gmail, CRM, and notifications

### 13.2 n8n Production Model

Production n8n should be deployed in queue mode with:

- Main instance for UI and workflow management
- Dedicated webhook processor for production webhook URLs
- Worker processes for execution
- Redis queue backend
- Postgres n8n database
- Shared encryption key across all n8n processes
- Workflow JSON versioned in Git

Do not rely on ad hoc `npx n8n` for production. Use pinned runtime versions and controlled promotion.

### 13.3 n8n Responsibilities

Use n8n for:

- Intake triggers
- Webhook handling
- Workflow branching
- Retries
- Error workflows
- Sub-workflow orchestration
- Approval callbacks
- Notifications
- SLA timers
- Connector sequencing
- Audit event writes

Do not use n8n alone for:

- Canonical business state
- Long-lived customer conversation memory
- Large attachment storage
- Policy source of truth
- Complex ranking
- Risky direct production mutation without validation

### 13.4 LLM Responsibilities

Use LLMs for:

- Classification
- Entity extraction
- Ambiguity detection
- Natural-language explanation
- Clarification drafting
- Confirmation drafting
- Exception summarization

Do not use LLMs for:

- Final policy decisions
- Silent production mutation
- Inventing missing details
- Acting as the only source of truth

Every model output that affects workflow state must be:

- Schema-constrained
- Confidence-scored
- Validated by deterministic rules
- Logged

### 13.5 Data Layer

Application Postgres is the durable system of record.

Core tables:

- `requests`
- `request_messages`
- `request_attachments`
- `parsed_request_versions`
- `entity_resolution_candidates`
- `validation_runs`
- `policy_decisions`
- `assignment_plans`
- `change_plans`
- `clarification_plans`
- `exception_cases`
- `approvals`
- `outbound_messages`
- `connector_jobs`
- `audit_events`
- `reference_customers`
- `reference_locations`
- `reference_roles`
- `reference_assignment_templates`
- `reference_notification_contacts`
- `sla_timers`

### 13.6 Workflow Inventory

Top-level n8n workflows:

- `intake_email_gmail`
- `intake_slack`
- `intake_form_webhook`
- `intake_crm_webhook`
- `manual_intake_submission`
- `request_router`
- `approval_action_handler`
- `customer_reply_reingest`
- `connector_executor`
- `sla_monitor`
- `error_handler`

Reusable sub-workflows:

- `normalize_message`
- `classify_request`
- `extract_entities`
- `resolve_context`
- `validate_request`
- `decide_automation_tier`
- `build_assignment_plan`
- `build_change_plan`
- `draft_clarification`
- `route_exception`
- `write_audit_event`
- `send_notification`

## 14. Data Contracts

### Canonical Request

Required fields:

- `request_id`
- `source_type`
- `source_message_id`
- `source_thread_id`
- `sender`
- `received_at`
- `raw_text`
- `normalized_text`
- `attachments`
- `request_type`
- `status`
- `extracted_fields`
- `field_confidences`
- `ambiguity_flags`
- `resolution_candidates`
- `validation_state`
- `policy_decision`

### Assignment Plan

Required fields:

- `plan_id`
- `request_id`
- `customer`
- `location`
- `position`
- `schedule`
- `headcount`
- `pay`
- `orientation`
- `requirements`
- `notification_settings`
- `assumptions`
- `execution_readiness`

### Change Plan

Required fields:

- `plan_id`
- `request_id`
- `target_assignment`
- `requested_operations`
- `before_state`
- `after_state`
- `diff_summary`
- `risk_flags`
- `approval_required`
- `execution_steps`

### Policy Decision

Required fields:

- `decision_id`
- `request_id`
- `automation_tier`
- `blocking_errors`
- `warnings`
- `reason_codes`
- `downstream_mutation_allowed`
- `customer_contact_allowed`
- `human_approval_required`
- `explanation`

### Audit Event

Required fields:

- `event_id`
- `request_id`
- `event_type`
- `actor_type`
- `actor_id`
- `payload`
- `created_at`

## 15. UI Requirements

### Queue View

Columns:

- Request age
- Customer
- Source
- Request type
- Confidence
- Automation tier
- Status
- Assignee
- SLA state

Actions:

- Filter
- Sort
- Assign
- Escalate
- Bulk review

### Request Detail View

Panels:

- Raw message thread
- Extracted fields
- Validation output
- Resolved references
- Proposed assignment plan or change plan
- Suggested reply
- Connector jobs
- Audit timeline

Actions:

- Approve
- Reject
- Edit fields
- Select candidate entity
- Send clarification
- Execute approved action
- Retry connector action
- Escalate
- Mark resolved

### Leadership View

Metrics:

- Median intake-to-plan time
- Median intake-to-execution time
- Automation rate
- Approval turnaround time
- Clarification rate
- Exception rate
- Stale request rate
- Correction rate
- Estimated revenue captured

## 16. Success Metrics

### Primary KPIs

- Median time from inbound request to launch-ready plan
- Median time from inbound request to downstream execution
- Percentage of requests auto-structured
- Percentage of routine requests auto-executed
- Percentage of requests requiring clarification
- Percentage of requests routed correctly on first pass
- Ops minutes saved per request
- Stale request rate
- Request-to-launch conversion rate

### Secondary KPIs

- Approval turnaround time
- Exception rate
- Correction rate after approval
- Duplicate request rate
- Downstream connector failure rate
- Customer response latency
- Human override rate

### Executive Metric

- Estimated revenue captured from faster turnaround and fewer dropped or stalled staffing requests

## 17. Implementation Workstreams

### Workstream 1: Business State and Policy Foundation

Define canonical request state, plan schemas, policy decision schema, audit events, status transitions, validation taxonomy, and automation tiers.

Deliverables:

- Application database schema
- Typed request and plan contracts
- Policy rule definitions
- Audit event taxonomy
- State transition map

### Workstream 2: n8n Orchestration Platform

Stand up the orchestration layer in a production-ready shape.

Deliverables:

- Pinned n8n runtime
- Queue-mode deployment design
- Redis and n8n Postgres configuration
- Workflow import/export process
- Shared error workflow
- Workflow naming and promotion conventions

### Workstream 3: Intake and Threading

Build the intake gateway across channels.

Deliverables:

- Gmail intake
- Slack intake
- Form/webhook intake
- CRM webhook intake
- Manual intake endpoint
- Thread linking
- Duplicate detection
- Attachment references

### Workstream 4: Intelligence and Validation

Build the request understanding pipeline.

Deliverables:

- Classification service
- Extraction service
- Schema validation
- Context resolution
- Deterministic validation engine
- Policy decision engine
- Explanation generation

### Workstream 5: Ops Control Plane

Build the internal UI operators will actually use.

Deliverables:

- Queue view
- Request detail view
- Field editing
- Approval actions
- Clarification sending
- Exception handling
- Audit timeline
- Connector job visibility

### Workstream 6: Execution Connectors

Build safe downstream execution.

Deliverables:

- Assignment creation connector
- Assignment update connector
- Outbound Slack connector
- Outbound Gmail connector
- CRM sync connector
- Idempotency keys
- Retry and failure handling

### Workstream 7: Monitoring and Revenue Reporting

Build operational visibility and leadership reporting.

Deliverables:

- SLA monitor workflow
- Stale request alerts
- Automation metrics
- Throughput metrics
- Revenue capture reporting
- Error dashboards

## 18. Testing Plan

### Core Scenario Tests

- Clean new assignment request becomes an assignment plan.
- Vague "same as last week" request resolves to the right prior assignment.
- Incomplete request generates a minimal clarification.
- Assignment modification produces a correct before/after diff.
- Unsupported request becomes an exception case.
- Approved request executes exactly once.
- Clarification reply continues the same request timeline.
- Human override is captured in audit history.

### Edge Case Tests

- Ambiguous customer name
- Ambiguous location name
- Conflicting shift dates
- Impossible time range
- Multiple candidate assignments
- Attachment-only details
- Duplicate inbound message
- Slack retry event
- Gmail thread reply
- Downstream timeout
- Partial connector failure
- Worker restart during execution

### Acceptance Criteria

- Every request is always in a visible, deterministic state.
- No model output can directly mutate downstream systems without policy validation.
- Every automated and human action has an audit event.
- Operators can understand why the system made a recommendation.
- Routine requests are faster to process than manual intake.
- Exceptions are easier to manage than inbox-based handling.

## 19. Risks and Mitigations

### Risk 1: Too Much Agent, Not Enough Workflow

If the product feels like a general AI assistant, it will look fluffy.

Mitigation:

Make the product queue-first, stateful, auditable, and action-oriented.

### Risk 2: False Confidence on Ambiguous Requests

Messy customer language may produce plausible but wrong interpretations.

Mitigation:

Use confidence thresholds, deterministic validation, candidate resolution, and human review for ambiguity.

### Risk 3: Weak Integration Story

If the product stops at parsed JSON, it will feel unfinished.

Mitigation:

Show queue transitions, approval actions, connector jobs, and downstream execution status.

### Risk 4: n8n State Misuse

Long-lived request state could become fragile if it lives only in paused workflow executions.

Mitigation:

Use Postgres as the product state machine and n8n as orchestration.

### Risk 5: Duplicate Downstream Actions

Retries could accidentally create duplicate assignments or updates.

Mitigation:

Use idempotency keys, connector job records, and downstream reconciliation.

### Risk 6: Attachment Handling at Scale

Queue-mode n8n cannot rely on filesystem binary storage.

Mitigation:

Use database-backed or object-storage-backed attachment handling.

## 20. References and n8n Grounding

This PRD assumes n8n is used as a workflow orchestrator, not the entire product backend.

Relevant n8n capabilities and constraints:

- Queue mode supports main, worker, and webhook processes with Redis and Postgres.
- The CLI exposes `start`, `worker`, `webhook`, `execute`, import, export, and publish commands.
- Wait nodes are useful for bounded approval and callback waits.
- Sub-workflows should be used to keep workflows modular.
- Error workflows should centralize failure handling.
- Custom execution data can make n8n executions easier to search by request or customer.
- Data Tables are useful for lightweight config or reference data, but not as the durable application datastore.
- Attachment strategy must account for queue-mode binary-data constraints.
- Slack and Gmail intake need channel-specific handling because their trigger models differ.

Official references:

- n8n queue mode: https://docs.n8n.io/hosting/scaling/queue-mode/
- n8n queue environment variables: https://docs.n8n.io/hosting/configuration/environment-variables/queue-mode/
- n8n CLI commands: https://docs.n8n.io/hosting/cli-commands/
- n8n Wait node: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.wait/
- n8n sub-workflows: https://docs.n8n.io/flow-logic/subworkflows/
- n8n error handling: https://docs.n8n.io/flow-logic/error-handling/
- n8n custom execution data: https://docs.n8n.io/workflows/executions/custom-executions-data/
- n8n binary data scaling: https://docs.n8n.io/hosting/scaling/binary-data/
- n8n external storage: https://docs.n8n.io/hosting/scaling/external-storage/
- n8n Data Tables: https://docs.n8n.io/data/data-tables/
- n8n Slack Trigger: https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.slacktrigger/
- n8n Gmail Trigger: https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.gmailtrigger/
