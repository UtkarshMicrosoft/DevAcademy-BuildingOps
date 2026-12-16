# Project plan (PRC-05)

Owner: whole team. Updated every week before the release PR.

## Milestones

| Week | Version | Goal | Status |
|---|---|---|---|
| 1 | - | Repo, CI skeleton, charter, plan, backlog, ADR-0001 | Late: charter and plan added in week 6 |
| 2 (released week 6) | v0.1.0 | Walking skeleton: Entra sign-in, Buildings page, web -> API -> PostgreSQL, Compose, seed v0, CI | In release |
| 7 | v0.2.0 | Image publishing + smoke test (OPS-C04/C05), M2 floor map start, data model draft (DB-C02) | Planned |
| 8 | v0.3.0 | M3 residents and leases with overlap constraint (DB-C03) | Planned |
| 9 | v0.4.0 | M4 maintenance work orders | Planned |
| 10 | v0.5.0 | M5 meters, billing and payments | Planned |
| 11 | v0.6.0 | M6 announcements and notifications | Planned |
| 12 | v1.0.0 | Both scenarios end to end, M7 audit and dashboards, full seed (PX-08), final docs | Planned |

## Module build order and dependencies

Module owner = accountable for the feature end to end (API, screens, tests).
Data/DB support = tables, migrations, constraints and database objects for that module.

| Order | Module | Depends on | Owner (FE + BE) | Data/DB support | Target release |
|---|---|---|---|---|---|
| 1 | M1 Identity and access | - | @navnsingh | @UtkarshMicrosoft (accounts, role assignments) | v0.1.0 (sign-in done), complete in v0.2.0 |
| 2 | M2 Buildings and 2D map | M1 | @Rounit-TSE-AUT | @UtkarshMicrosoft (buildings, floors, units, map data) | v0.2.0 |
| 3 | M3 Residents and leases | M1, M2 | @navnsingh | @UtkarshMicrosoft (lease-overlap constraint, DB-C03) | v0.3.0 |
| 4 | M4 Maintenance work orders | M1-M3 | @Rounit-TSE-AUT | @UtkarshMicrosoft (status-history trigger, DB-C06) | v0.4.0 |
| 5 | M5 Meters, billing, payments | M2, M3 | @navnsingh | @UtkarshMicrosoft (billing function, transactions, DB-C06/C07) | v0.5.0 |
| 6 | M6 Announcements, notifications | M1, M4, M5 | @Rounit-TSE-AUT | @UtkarshMicrosoft (outbox table) | v0.6.0 |
| 7 | M7 Audit, dashboards, reporting | all | @navnsingh | @UtkarshMicrosoft (audit table, balances view, indexes DB-C05) | v0.6.0 |


## Engineering package ownership

| Package | Owner | Status |
|---|---|---|
| OPS Core (OPS-C01 to C09) | @UtkarshMicrosoft | C01, C03 done; C04-C09 in progress |
| DB Core (DB-C01 to C09) | @UtkarshMicrosoft | C01 (ADR-0001) proposed; others planned |
| BE Core | <@navnsingh or @Rounit-TSE-AUT> | M1 Done |
| FE Core | <@navnsingh or @Rounit-TSE-AUT> | M1 Done |
| <Advanced packages chosen by the team> | <owner> | <status> |

## Risks

| Risk | Impact | Mitigation | Owner |
|---|---|---|---|
| Release cadence started late | Fewer weekly releases as evidence | Release weekly from now; record reason here | Release captain |
| No automatic image publishing yet | OPS-C05 blocking item | `publish.yml` is the v0.2.0 goal | @UtkarshMicrosoft |
| Entra demo users must exist in the tenant | Demo sign-in fails | Document demo accounts; test before each release | @navnsingh |
| Parallel module work can diverge from `preview` | Rework and merge conflicts | Keep PRs small, merge at least weekly, run smoke test after each merge | Whole team |

## Plan changes (dated)

| Date | Change | Reason |
|---|---|---|
| 2026-12-15 | Charter and plan added; v0.1.0 released in week 6 instead of week 2 | Initial weeks were spent stabilizing local setup, CI baseline and authentication before finalizing governance docs |
