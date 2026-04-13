# Policy Matrix

## Purpose

The policy matrix converts validation results and model confidence into automation tiers. It prevents the model from becoming the policy engine.

## Inputs

- Request type
- Required-field completeness
- Classification confidence
- Field-level confidence
- Entity resolution confidence
- Validation issues
- Assignment state conflicts
- Customer-contact permission
- Downstream mutation permission
- Request complexity flags

## Automation Tier Rules

### Auto Execute

Use only when all conditions are true:

- Request type is supported.
- Required fields are present.
- Classification confidence is at least `0.90`.
- Required field confidence values are at least `0.85`.
- Entity resolution confidence is at least `0.90`.
- No blocking errors exist.
- No policy-sensitive flags exist.
- Downstream mutation is explicitly allowed.
- Customer-contact policy allows confirmation.

Default action:

- Execute connector job.
- Send confirmation.
- Write audit events.

### Approval Required

Use when all conditions are true:

- Request type is supported.
- Required fields are present or operator can edit known ambiguity.
- No blocking errors exist.
- At least one material assignment field changes.
- Confidence is moderate or policy requires review.

Typical triggers:

- Assignment modification
- Prior-context reference such as "same as last week"
- Customer or location match is likely but not certain
- Headcount, time, or backfill setting changes an existing assignment

Default action:

- Create plan.
- Route to approval queue.
- Execute only after human approval.

### Clarification Required

Use when all conditions are true:

- Request appears legitimate and supported.
- Missing information can be resolved by a short customer reply.
- No exception-only flag is present.

Typical triggers:

- Missing location
- Missing role
- Missing start or end time
- Missing headcount
- Ambiguous prior assignment reference
- Multiple plausible templates

Default action:

- Generate minimum question set.
- Draft outbound clarification.
- Wait for reply in same request timeline.

### Exception Only

Use when any condition is true:

- Request type is unsupported.
- Classification confidence is below `0.65`.
- Customer identity is ambiguous across multiple accounts.
- Request spans complex multi-site or multi-week structure without enough detail.
- Request includes unusual pay, pricing, legal, compliance, or contract terms.
- Requested action conflicts with current assignment state.
- Downstream mutation is not allowed by policy.
- The system cannot determine a safe next action.

Default action:

- Create exception case.
- Assign owner or exception queue.
- Do not mutate downstream systems.

## Policy Reason Codes

Use stable reason codes in `policy_decisions.reason_codes`.

- `SUPPORTED_REQUEST_TYPE`
- `UNSUPPORTED_REQUEST_TYPE`
- `HIGH_CLASSIFICATION_CONFIDENCE`
- `LOW_CLASSIFICATION_CONFIDENCE`
- `REQUIRED_FIELDS_COMPLETE`
- `MISSING_REQUIRED_FIELDS`
- `ENTITY_RESOLUTION_HIGH_CONFIDENCE`
- `ENTITY_RESOLUTION_AMBIGUOUS`
- `PRIOR_CONTEXT_REFERENCE`
- `ASSIGNMENT_MODIFICATION`
- `DOWNSTREAM_MUTATION_ALLOWED`
- `DOWNSTREAM_MUTATION_BLOCKED`
- `CUSTOMER_CONTACT_ALLOWED`
- `CUSTOMER_CONTACT_BLOCKED`
- `POLICY_SENSITIVE_REQUEST`
- `ASSIGNMENT_STATE_CONFLICT`
- `COMPLEX_MULTI_WEEK_REQUEST`
- `COMPLEX_MULTI_SITE_REQUEST`

## Default Thresholds

- High classification confidence: `0.90`
- Moderate classification confidence: `0.65` to `0.89`
- Low classification confidence: below `0.65`
- High required-field confidence: `0.85`
- High entity-resolution confidence: `0.90`

These thresholds should be configurable and logged with every policy decision.

