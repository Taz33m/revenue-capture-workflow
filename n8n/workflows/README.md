# n8n Workflow Exports

Store exported n8n workflow JSON files in this directory.

Recommended workflow files:

- `intake_email_gmail.json`
- `intake_slack.json`
- `intake_form_webhook.json`
- `intake_crm_webhook.json`
- `manual_intake_submission.json`
- `request_router.json`
- `approval_action_handler.json`
- `customer_reply_reingest.json`
- `connector_executor.json`
- `sla_monitor.json`
- `error_handler.json`

Reusable sub-workflows should be exported with the prefix `sub_`.

Promotion pattern:

- Build or edit in local n8n.
- Export workflow JSON.
- Commit the JSON here.
- Import into staging.
- Validate with sample payloads.
- Publish to production.

