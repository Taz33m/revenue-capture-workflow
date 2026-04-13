# Data Contracts

## Contract Principles

- Contracts are stable boundaries between n8n, services, the admin UI, and connectors.
- Model outputs must conform to schemas before they are persisted.
- All fields that came from language extraction should preserve both raw and normalized values.
- Confidence and ambiguity should be explicit, not implied.
- Downstream mutation requires a policy decision, not just a plan.

## Canonical Request

```ts
type CanonicalRequest = {
  request_id: string;
  source_type: "gmail" | "slack" | "form" | "crm" | "manual";
  source_message_id: string;
  source_thread_id: string | null;
  sender: Sender;
  received_at: string;
  raw_text: string;
  normalized_text: string;
  attachments: AttachmentRef[];
  request_type: RequestType;
  status: RequestStatus;
  extracted_fields: ExtractedFields;
  field_confidences: Record<string, number>;
  ambiguity_flags: AmbiguityFlag[];
  resolution_candidates: ResolutionCandidate[];
  validation_state: ValidationState;
  policy_decision: PolicyDecision | null;
};
```

## Request Type

```ts
type RequestType =
  | "new_assignment_request"
  | "new_shift_request"
  | "assignment_modification"
  | "worker_or_backfill_request"
  | "notification_recipient_update"
  | "status_inquiry"
  | "unsupported_or_other";
```

## Extracted Fields

```ts
type ExtractedFields = {
  customer?: ExtractedValue;
  location?: ExtractedValue;
  role?: ExtractedValue;
  shift_dates?: ExtractedValue;
  start_time?: ExtractedValue;
  end_time?: ExtractedValue;
  headcount?: ExtractedValue;
  wage_or_pay_reference?: ExtractedValue;
  orientation_details?: ExtractedValue;
  certification_requirements?: ExtractedValue;
  urgency?: ExtractedValue;
  prior_assignment_reference?: ExtractedValue;
  backfill_preference?: ExtractedValue;
  notification_recipients?: ExtractedValue;
  notes?: ExtractedValue;
};

type ExtractedValue = {
  raw: string;
  normalized: string | number | boolean | string[] | null;
  confidence: number;
  source_span?: string;
};
```

## Assignment Plan

```ts
type AssignmentPlan = {
  plan_id: string;
  request_id: string;
  customer: ResolvedEntity;
  location: ResolvedEntity;
  position: ResolvedEntity;
  schedule: SchedulePattern;
  headcount: number;
  pay: PayDetails | PayReference | null;
  orientation: OrientationDetails | null;
  requirements: string[];
  notification_settings: NotificationSettings;
  assumptions: string[];
  execution_readiness: "ready" | "needs_approval" | "needs_clarification" | "blocked";
};
```

## Change Plan

```ts
type ChangePlan = {
  plan_id: string;
  request_id: string;
  target_assignment: ResolvedEntity | null;
  target_assignment_candidates: ResolutionCandidate[];
  requested_operations: ChangeOperation[];
  before_state: Record<string, unknown>;
  after_state: Record<string, unknown>;
  diff_summary: string;
  risk_flags: string[];
  approval_required: boolean;
  execution_steps: ConnectorStep[];
};
```

## Clarification Plan

```ts
type ClarificationPlan = {
  plan_id: string;
  request_id: string;
  missing_fields: string[];
  ambiguity_flags: AmbiguityFlag[];
  minimum_question_set: string[];
  suggested_message: string;
  send_policy: "human_review_required" | "auto_send_allowed" | "internal_only";
};
```

## Exception Case

```ts
type ExceptionCase = {
  case_id: string;
  request_id: string;
  severity: "low" | "medium" | "high";
  reason_codes: string[];
  summary: string;
  evidence: Record<string, unknown>;
  recommended_next_action: string;
  owner_id: string | null;
  status: "open" | "assigned" | "resolved" | "rejected";
};
```

## Policy Decision

```ts
type PolicyDecision = {
  decision_id: string;
  request_id: string;
  automation_tier:
    | "auto_execute"
    | "approval_required"
    | "clarification_required"
    | "exception_only";
  blocking_errors: ValidationIssue[];
  warnings: ValidationIssue[];
  reason_codes: string[];
  downstream_mutation_allowed: boolean;
  customer_contact_allowed: boolean;
  human_approval_required: boolean;
  explanation: string;
};
```

## Audit Event

```ts
type AuditEvent = {
  event_id: string;
  request_id: string;
  event_type: string;
  actor_type: "system" | "operator" | "customer" | "connector" | "model";
  actor_id: string | null;
  payload: Record<string, unknown>;
  created_at: string;
};
```

## Connector Job

```ts
type ConnectorJob = {
  connector_job_id: string;
  request_id: string;
  connector_type:
    | "assignment_create"
    | "assignment_update"
    | "gmail_send"
    | "slack_send"
    | "crm_sync";
  idempotency_key: string;
  status: "queued" | "running" | "succeeded" | "failed" | "retrying" | "canceled";
  input_payload: Record<string, unknown>;
  output_payload: Record<string, unknown> | null;
  downstream_record_id: string | null;
  attempt_count: number;
  last_error: string | null;
};
```

