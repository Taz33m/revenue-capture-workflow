# Technical Architecture

## Architecture Goal

Build Revenue Capture Agent as a durable ops workflow system, not a single AI automation. n8n should coordinate the business process, while application services and Postgres own durable state, validation, policy, auditability, and downstream execution safety.

## Runtime Components

- `n8n main`: workflow management UI, trigger registration, and orchestration entrypoint
- `n8n webhook`: dedicated production webhook processor for Slack, forms, CRM, and callbacks
- `n8n workers`: workflow execution workers using queue mode
- `Redis`: n8n execution broker in queue mode
- `n8n Postgres`: n8n internal workflow and execution database
- `Application Postgres`: durable product database for requests, plans, approvals, connector jobs, and audit events
- `LLM service`: schema-constrained classification, extraction, ambiguity detection, and drafting
- `Policy service`: deterministic validation and automation-tier decisions
- `Next.js admin`: operator control plane
- `Connector services`: idempotent downstream create/update and outbound messaging
- `Object storage`: production attachment storage when files exceed database-friendly size

## Component Boundaries

### n8n owns

- Source triggers
- Workflow routing
- Retry orchestration
- Error workflows
- Sub-workflow composition
- Approval callbacks
- SLA timers
- Notifications
- Connector job dispatch

### Application Postgres owns

- Request lifecycle state
- Message and thread history
- Parsed output versions
- Entity resolution candidates
- Validation results
- Policy decisions
- Assignment and change plans
- Approvals
- Connector job state
- Audit event history

### LLM service owns

- Natural-language classification
- Field extraction
- Ambiguity detection
- Explanation generation
- Clarification drafting
- Confirmation drafting
- Exception summarization

### Policy service owns

- Required-field checks
- Supported workflow matrix
- Date and time sanity checks
- Assignment-state conflict checks
- Customer-contact permission
- Downstream mutation permission
- Automation-tier decision

### Connector services own

- Idempotency keys
- Downstream action execution
- Outbound Slack and email sends
- CRM sync
- Retry-safe failure reporting
- Downstream reconciliation

## End-to-End Flow

```mermaid
flowchart LR
  A["Inbound message"] --> B["n8n intake workflow"]
  B --> C["Application Postgres request record"]
  C --> D["LLM classify/extract"]
  D --> E["Context resolution"]
  E --> F["Policy and validation"]
  F --> G{"Outcome"}
  G --> H["Assignment plan"]
  G --> I["Change plan"]
  G --> J["Clarification plan"]
  G --> K["Exception case"]
  H --> L["Ops approval or auto-execute"]
  I --> L
  J --> M["Outbound question"]
  K --> N["Human exception queue"]
  L --> O["Connector job"]
  O --> P["Downstream system"]
  P --> Q["Audit and confirmation"]
```

## Request Lifecycle State Machine

Use explicit request statuses:

- `received`
- `normalizing`
- `classifying`
- `extracting`
- `resolving_context`
- `validating`
- `planning`
- `clarification_required`
- `awaiting_customer_reply`
- `approval_required`
- `awaiting_approval`
- `approved`
- `executing`
- `executed`
- `exception`
- `rejected`
- `resolved`
- `failed`

State transitions must always write an audit event.

## Automation Tiers

- `auto_execute`: validated, standard, high-confidence, policy-allowed
- `approval_required`: standard but material, ambiguous enough for review, or policy requires approval
- `clarification_required`: missing required information that can be resolved by customer reply
- `exception_only`: unsupported, risky, low-confidence, conflicting, or policy-sensitive

## n8n Deployment Decision

Use pinned, self-hosted n8n in queue mode.

Required deployment pieces:

- Main process: `n8n start`
- Webhook process: `n8n webhook`
- Worker process: `n8n worker --concurrency=<value>`
- Redis for queue execution
- Shared `N8N_ENCRYPTION_KEY`
- Postgres for n8n internals
- Workflow export/import for promotion

Avoid running production through ad hoc `npx n8n`. Use a pinned container or package version and explicit workflow promotion.

## Storage Decision

Use two Postgres databases or two schemas:

- One for n8n internals
- One for product application state

Do not store the product source of truth in n8n executions. Executions are observability artifacts, not business records.

## Attachment Decision

For local demos, attachment metadata can be stored in Postgres and small files can be stored in database-backed binary mode.

For production, use object storage because queue-mode n8n cannot rely on local filesystem binary storage.

## Security and Access

- Store provider credentials in n8n credentials or a secrets manager.
- Keep workflow JSON free of secrets.
- Require operator authentication in the admin app.
- Track every human action with actor ID and reason where relevant.
- Redact sensitive raw payload fields in logs where possible.
- Use least-privilege credentials for Gmail, Slack, CRM, and downstream systems.

## Observability

Minimum operational visibility:

- Request status counts
- Automation tier distribution
- Queue age
- SLA breach count
- Connector failures
- Retry count
- Classification and extraction confidence
- Human override rate
- Time from request received to plan created
- Time from request received to execution complete

