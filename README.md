# Revenue Capture Agent

An internal request-to-assignment copilot for converting messy staffing demand into validated assignment plans, change plans, clarification loops, and exception cases.

This repository currently contains the product and implementation planning package for the ideal final product. It is designed to be handed to an engineer, automation builder, or agent and used as the basis for implementation.

## Document Map

- `PRD-Revenue-Capture-Agent.md`: Full product requirements document
- `docs/technical-architecture.md`: System architecture, component boundaries, runtime model, and operational decisions
- `docs/n8n-workflows.md`: n8n workflow inventory, sub-workflow contracts, and failure handling
- `docs/data-contracts.md`: Canonical request, plan, decision, and audit contracts
- `docs/policy-matrix.md`: Automation tier rules, thresholds, and reason codes
- `db/schema.sql`: Initial Postgres schema for the application source of truth
- `prompts/classify-and-extract.md`: LLM contract for request understanding
- `prompts/draft-communications.md`: LLM contract for clarification, confirmation, and exception copy
- `schemas/canonical-request.schema.json`: JSON Schema for the canonical request object
- `samples/demo-requests.json`: Sample inputs for the demo and first test harness
- `docs/implementation-roadmap.md`: Build order and acceptance gates
- `docs/demo-script.md`: End-to-end demo path for the product narrative
- `n8n/workflows/revenue_capture_full_automation_demo.json`: End-to-end n8n automation that runs the mocked request-to-assignment flow

## Product Summary

Revenue Capture Agent turns inbound customer labor requests from email, Slack, forms, CRM notes, and manual intake into one of four operational outcomes:

- Assignment plan
- Change plan
- Clarification plan
- Exception case

The system uses n8n for workflow orchestration, an LLM layer for parsing and drafting, Postgres as the durable source of truth, and a thin admin UI for operator approval and exception handling.

## Architecture Summary

- n8n orchestrates triggers, branches, retries, callbacks, notifications, and connector sequencing.
- Postgres stores durable business state, request history, plans, approvals, and audit events.
- LLM services classify, extract, detect ambiguity, and draft communications.
- A validation and policy engine determines automation tier and execution eligibility.
- A Next.js admin app gives operators queue, detail, approval, and exception workflows.
- Connector jobs safely execute approved actions against downstream systems.

## Implementation Principle

The model may propose. The rules engine must validate. The workflow may route. The connector may execute only when policy allows.
