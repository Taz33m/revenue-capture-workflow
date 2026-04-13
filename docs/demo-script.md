# Demo Script

## Demo Goal

Show that Revenue Capture Agent captures messy customer demand and turns it into operational action faster than manual intake.

The demo should prove:

- The system understands messy staffing language.
- The system resolves prior context.
- The system asks only missing questions.
- The system routes risky work to humans.
- The system creates an auditable path to execution.

## Demo Setup

Seed reference data:

- Customer: Acme Logistics
- Location: Tracy Warehouse
- Role: Forklift Operator
- Prior assignment: Tracy Forklift AM Shift, previous week, 10 workers, 6:00am-2:30pm
- Template pay reference: standard forklift operator rate
- Notification contact: ops-lead@acme.example

## Scenario 1: New Assignment Request

Input:

> Need 12 forklift operators next Mon-Thu, Tracy warehouse, 6am-2:30pm, same setup as last week but add 2 more people, orientation Sunday.

Expected system output:

- Request type: new assignment request
- Resolved customer: Acme Logistics
- Resolved location: Tracy Warehouse
- Resolved role: Forklift Operator
- Resolved prior assignment: Tracy Forklift AM Shift
- Assignment plan with 12 workers
- Schedule: next Monday through Thursday, 6:00am-2:30pm
- Orientation note: Sunday
- Automation tier: approval required
- Assumptions: same pay and requirements as prior assignment

Operator action:

- Review raw message and extracted fields side by side
- Approve plan
- Connector job writes to launch queue
- Confirmation draft is generated
- Audit timeline shows all steps

## Scenario 2: Simple Modification

Input:

> For tomorrow's Tracy assignment, bump headcount from 8 to 10 and turn on backfill.

Expected system output:

- Request type: assignment modification
- Candidate target assignment found
- Change plan generated
- Before/after diff shows headcount 8 to 10
- Backfill preference set to enabled
- Automation tier: approval required or auto execute depending on policy

Operator action:

- Approve diff
- Connector job updates launch queue or downstream assignment system
- Audit timeline records before/after state

## Scenario 3: Missing Information

Input:

> Can you put up another warehouse shift for Friday?

Expected system output:

- Request type: new shift request
- Missing fields: location, role, time, headcount
- Clarification plan generated
- Suggested message asks only for required fields

Suggested reply:

> Happy to. To set this up, I need the location, role, shift start/end time, and headcount. If this should match a prior shift, send that reference and I can use it as the template.

Operator action:

- Send clarification
- Customer reply re-enters same request timeline

## Scenario 4: Exception Routing

Input:

> We need coverage across all California sites for the next six weeks, same structure as Q4 but cheaper if possible.

Expected system output:

- Request type: unsupported or complex assignment request
- Blocking issues: multi-site, multi-week, ambiguous template, pricing change
- Automation tier: exception only
- Exception case generated
- Suggested internal summary and next action

Operator action:

- Assign exception to ops or account manager
- Audit timeline records escalation

## Demo Close

Close with the business value:

- Messy inbound demand became structured work.
- Routine work moved quickly.
- Missing info became a precise question.
- Risky work was escalated instead of guessed.
- Every step was auditable.
- The system captures revenue by reducing request stalls and manual re-entry.

