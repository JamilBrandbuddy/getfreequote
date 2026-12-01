<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Resolve operational permissions from protected user_roles rows using permissionsFor; enforce is_operator in server handlers so UI labels cannot grant access.
- Retain is_staff as a database compatibility wrapper during role rollout so older published code keeps working.
- Keep user-role administration in authenticated roles.functions handlers with an Admin check before privileged account lookups; operational permissions must not grant privilege assignment.
- Use filtered_reporting_quotes for list, analytics and exports so combined filters and Regina boundaries cannot diverge; aggregate in SQL and paginate exports on the server.
- Generate XLSX in memory through the maintained SheetJS distribution inside server-only export helpers to avoid filesystem-dependent writers in the Worker; export explicit safe columns only.
- Derive phone area-code regions from src/config/canadianAreaCodes.ts mirrored by SQL public.phone_region_code (never stored over phone fields); change both together via a new migration so dashboard filters and exports stay consistent.
- Change quote conversion outcomes only through public.set_quote_conversion (a trigger blocks direct column writes) so every change is audited in quote_conversion_history; quote status only suggests outcomes.
- Bulk email: send campaigns only via the separate marketing provider in campaigns.server.ts (MARKETING_RESEND_API_KEY), never the transactional app-email sender, so marketing cannot hurt quote-email deliverability; eligibility rules live in src/lib/email-campaign.ts.
- Marketing reports: Marketing edits marketing_reports drafts; publishing goes only through public.publish_marketing_report, which snapshots immutable marketing_report_versions — Admin reads versions only, so drafts never reach the client view.
- Derive report call summaries through the client-safe callSummary helper from monthly source fields; avoid summing campaign breakdowns again so preview and published totals agree.

- Store per-month report display settings in report data and preserve them through validation and immutable publication so client reports never read draft preferences.
- Build marketing trend values from the same monthly summary sources, with quote stats fetched per period; keep missing months as gaps and never combine currencies or campaign subtotals.
- Export marketing PDFs from the same published report UI in a browser-only offscreen layout, embedding bounded image strips into one proportional page to avoid canvas limits and draft leakage.
