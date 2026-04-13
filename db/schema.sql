create extension if not exists pgcrypto;

create type source_type as enum ('gmail', 'slack', 'form', 'crm', 'manual');
create type request_type as enum (
  'new_assignment_request',
  'new_shift_request',
  'assignment_modification',
  'worker_or_backfill_request',
  'notification_recipient_update',
  'status_inquiry',
  'unsupported_or_other'
);
create type request_status as enum (
  'received',
  'normalizing',
  'classifying',
  'extracting',
  'resolving_context',
  'validating',
  'planning',
  'clarification_required',
  'awaiting_customer_reply',
  'approval_required',
  'awaiting_approval',
  'approved',
  'executing',
  'executed',
  'exception',
  'rejected',
  'resolved',
  'failed'
);
create type automation_tier as enum (
  'auto_execute',
  'approval_required',
  'clarification_required',
  'exception_only'
);
create type plan_status as enum ('draft', 'ready', 'approved', 'executed', 'rejected', 'superseded', 'blocked');
create type approval_decision as enum ('approved', 'rejected', 'edited', 'escalated');
create type connector_status as enum ('queued', 'running', 'succeeded', 'failed', 'retrying', 'canceled');
create type actor_type as enum ('system', 'operator', 'customer', 'connector', 'model');

create table requests (
  id uuid primary key default gen_random_uuid(),
  source_type source_type not null,
  source_thread_id text,
  sender_email text,
  sender_name text,
  request_type request_type,
  status request_status not null default 'received',
  current_automation_tier automation_tier,
  current_customer_id uuid,
  current_location_id uuid,
  current_assignment_id text,
  assignee_id text,
  received_at timestamptz not null default now(),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  source_type source_type not null,
  source_message_id text not null,
  source_thread_id text,
  sender jsonb not null default '{}'::jsonb,
  raw_payload jsonb not null default '{}'::jsonb,
  raw_text text not null,
  normalized_text text,
  received_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (source_type, source_message_id)
);

create table request_attachments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  message_id uuid references request_messages(id) on delete set null,
  source_attachment_id text,
  file_name text,
  mime_type text,
  storage_url text,
  storage_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table parsed_request_versions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  request_type request_type not null,
  request_type_confidence numeric(5,4) not null,
  extracted_json jsonb not null,
  field_confidences jsonb not null default '{}'::jsonb,
  ambiguity_flags jsonb not null default '[]'::jsonb,
  model_name text,
  model_version text,
  prompt_version text,
  created_at timestamptz not null default now()
);

create table reference_customers (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  name text not null,
  aliases text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reference_locations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references reference_customers(id) on delete cascade,
  external_id text unique,
  name text not null,
  address text,
  timezone text,
  aliases text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reference_roles (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  name text not null,
  aliases text[] not null default '{}',
  required_certifications text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reference_assignment_templates (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references reference_customers(id) on delete cascade,
  location_id uuid references reference_locations(id) on delete set null,
  role_id uuid references reference_roles(id) on delete set null,
  external_assignment_id text,
  name text not null,
  template_json jsonb not null,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reference_notification_contacts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references reference_customers(id) on delete cascade,
  location_id uuid references reference_locations(id) on delete set null,
  name text,
  email text,
  slack_user_id text,
  role text,
  allowed_for_callouts boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table entity_resolution_candidates (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  parsed_version_id uuid references parsed_request_versions(id) on delete set null,
  entity_type text not null,
  candidate_id text not null,
  candidate_label text not null,
  confidence numeric(5,4) not null,
  selected boolean not null default false,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table validation_runs (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  parsed_version_id uuid references parsed_request_versions(id) on delete set null,
  blocking_errors jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  informational jsonb not null default '[]'::jsonb,
  missing_fields jsonb not null default '[]'::jsonb,
  validated_at timestamptz not null default now()
);

create table policy_decisions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  validation_run_id uuid references validation_runs(id) on delete set null,
  automation_tier automation_tier not null,
  reason_codes text[] not null default '{}',
  downstream_mutation_allowed boolean not null default false,
  customer_contact_allowed boolean not null default false,
  human_approval_required boolean not null default true,
  explanation text not null,
  created_at timestamptz not null default now()
);

create table assignment_plans (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  policy_decision_id uuid references policy_decisions(id) on delete set null,
  status plan_status not null default 'draft',
  draft_json jsonb not null,
  assumptions text[] not null default '{}',
  downstream_record_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table change_plans (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  policy_decision_id uuid references policy_decisions(id) on delete set null,
  status plan_status not null default 'draft',
  target_assignment_id text,
  requested_operations jsonb not null default '[]'::jsonb,
  before_state jsonb not null default '{}'::jsonb,
  after_state jsonb not null default '{}'::jsonb,
  diff_summary text,
  risk_flags text[] not null default '{}',
  downstream_record_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table clarification_plans (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  policy_decision_id uuid references policy_decisions(id) on delete set null,
  missing_fields text[] not null default '{}',
  ambiguity_flags jsonb not null default '[]'::jsonb,
  minimum_question_set text[] not null default '{}',
  suggested_message text not null,
  send_policy text not null default 'human_review_required',
  status plan_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table exception_cases (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  severity text not null default 'medium',
  reason_codes text[] not null default '{}',
  summary text not null,
  evidence jsonb not null default '{}'::jsonb,
  recommended_next_action text,
  owner_id text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table approvals (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  plan_type text,
  plan_id uuid,
  reviewer_id text not null,
  decision approval_decision not null,
  comments text,
  decided_at timestamptz not null default now()
);

create table outbound_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  channel source_type not null,
  recipient jsonb not null default '{}'::jsonb,
  message_body text not null,
  status text not null default 'draft',
  sent_at timestamptz,
  source_message_id text,
  created_at timestamptz not null default now()
);

create table connector_jobs (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  connector_type text not null,
  idempotency_key text not null unique,
  status connector_status not null default 'queued',
  input_payload jsonb not null default '{}'::jsonb,
  output_payload jsonb,
  downstream_record_id text,
  attempt_count integer not null default 0,
  last_error text,
  next_retry_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table audit_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references requests(id) on delete cascade,
  event_type text not null,
  actor_type actor_type not null,
  actor_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table sla_timers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references requests(id) on delete cascade,
  timer_type text not null,
  due_at timestamptz not null,
  fired_at timestamptz,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index idx_requests_status on requests(status);
create index idx_requests_source_thread on requests(source_type, source_thread_id);
create index idx_requests_received_at on requests(received_at);
create index idx_request_messages_request_id on request_messages(request_id);
create index idx_parsed_request_versions_request_id on parsed_request_versions(request_id);
create index idx_entity_resolution_request_id on entity_resolution_candidates(request_id);
create index idx_validation_runs_request_id on validation_runs(request_id);
create index idx_policy_decisions_request_id on policy_decisions(request_id);
create index idx_assignment_plans_request_id on assignment_plans(request_id);
create index idx_change_plans_request_id on change_plans(request_id);
create index idx_clarification_plans_request_id on clarification_plans(request_id);
create index idx_exception_cases_request_id on exception_cases(request_id);
create index idx_connector_jobs_status on connector_jobs(status);
create index idx_connector_jobs_request_id on connector_jobs(request_id);
create index idx_audit_events_request_created on audit_events(request_id, created_at);
create index idx_sla_timers_due on sla_timers(status, due_at);

