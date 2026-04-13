# Implementation Roadmap

## Build Strategy

Build the product in large, coherent slices that each prove a major part of the final system. Avoid tiny proof-of-concept fragments that stop at parsed JSON.

## Slice 1: Durable Request Backbone

Goal: Create the source of truth that every workflow, UI, and connector depends on.

Deliverables:

- Application Postgres schema
- Request lifecycle statuses
- Audit event writer
- Request/message/thread persistence
- Parsed output versioning
- Policy decision records

Acceptance gate:

- A request can be created, updated through lifecycle states, and fully reconstructed from audit events.

## Slice 2: Intake and Routing

Goal: Get real inbound demand into the same canonical pipeline.

Deliverables:

- Gmail intake workflow
- Slack intake workflow
- Form/webhook intake workflow
- Manual intake endpoint
- Duplicate detection
- Thread linking
- Request router workflow

Acceptance gate:

- The same sample staffing request can enter through Gmail, Slack, or manual intake and produce the same canonical request record.

## Slice 3: Intelligence and Policy Boundary

Goal: Convert messy language into structured fields without letting the model own decisions.

Deliverables:

- Classification prompt and schema
- Extraction prompt and schema
- Context resolution process
- Deterministic validation rules
- Policy decision engine
- Confidence and ambiguity handling

Acceptance gate:

- Clean requests, vague requests, and risky requests are routed into different automation tiers with visible explanations.

## Slice 4: Plan Generation

Goal: Produce useful operator artifacts, not just raw JSON.

Deliverables:

- Assignment plan builder
- Change plan builder
- Clarification plan builder
- Exception case builder
- Before/after diff generation
- Assumption summaries

Acceptance gate:

- Operators can review a request and immediately understand the proposed assignment, change, question, or exception.

## Slice 5: Ops Control Plane

Goal: Make the system usable as the daily operations surface.

Deliverables:

- Queue view
- Request detail view
- Raw message and structured interpretation side by side
- Approval, reject, edit, clarify, escalate, retry, and resolve actions
- Audit timeline
- Connector job visibility

Acceptance gate:

- An operator can process the core demo scenarios without opening n8n.

## Slice 6: Safe Execution

Goal: Move from planning to action without creating duplicate or unsafe downstream mutations.

Deliverables:

- Connector job table
- Assignment create connector
- Assignment update connector
- Outbound Slack connector
- Outbound Gmail connector
- CRM sync connector
- Idempotency and retry handling

Acceptance gate:

- An approved assignment or change plan executes exactly once, records downstream IDs, and confirms the result.

## Slice 7: Operational Monitoring

Goal: Prove the product improves revenue capture and operator throughput.

Deliverables:

- SLA monitor workflow
- Stale request alerts
- Automation rate reporting
- Time-to-plan reporting
- Time-to-execution reporting
- Exception and clarification reporting
- Connector failure reporting

Acceptance gate:

- Leadership can see request throughput, bottlenecks, automation rate, stale work, and estimated revenue-capture impact.

## Recommended First Demo Path

Build one complete golden path before broadening:

- Manual intake plus Slack intake
- New assignment request
- Classification and extraction
- Context resolution from seeded reference data
- Assignment plan generation
- Approval in admin UI
- Connector job that writes to a launch queue table
- Confirmation draft
- Full audit timeline

Then add:

- Assignment modification
- Clarification loop
- Exception case
- Gmail intake
- Real downstream connector

