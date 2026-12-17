# Team Charter (PRC-01)

Agreed on: 2026-12-16. Signed off by: Utkarsh Gupta, Navn Singh.

## Team

| Member | GitHub | Engineering packages owned | Also responsible for |
|---|---|---|---|
| Utkarsh Gupta | @UtkarshMicrosoft | OPS (DevOps), DB (Data) | CI/CD, releases, database |
| Navn Singh | @navnsingh | M1 Identity and access (BE/FE) | Sign-in, API authorization |

## Working agreement

| Topic | Agreement |
|---|---|
| Availability | Mon-Fri, 10:00-18:00 IST |
| Response time | Teams messages within 4 working hours |
| Review turnaround | PRs reviewed within 1 working day |
| Communication channel | Teams chat "BuildingOps"; decisions written in the PR or issue |
| Weekly sync | Weekley sync in office whenever we all are free at same time andbnotes in `docs/team/sync-notes.md` |
| Decision-making | Package owner decides inside their package; cross-cutting decisions by majority, written as an ADR |
| Conflict resolution | Talk 1:1 first; then the whole team in the weekly sync; then escalate to the mentor |

## Release-captain rotation
The release captain opens the weekly release PR (`preview` -> `main`), collects the evidence (CI run, smoke test, screenshots), makes sure it gets 2 approvals from the other two members, merges it with a merge commit, creates the version tag, publishes the GitHub Release with the release record, and records the smoke-test result.
| Week | Version | Release captain | Note |
|---|---|---|---|
| 6 | v0.1.0 | @UtkarshMicrosoft | First release; sets up the release process |
| 7 | v0.2.0 | @UtkarshMicrosoft | Adds automatic image publishing and smoke test; @navnsingh shadows |
| 8 | v0.3.0 | @navnsingh | First release as captain; @UtkarshMicrosoft supports |
| 9 | v0.4.0 | @Rounit-TSE-AUT | First release as captain; @UtkarshMicrosoft supports |
| 10 | v0.5.0 | @UtkarshMicrosoft | |
| 11 | v0.6.0 | @navnsingh | Release candidate before final submission |
| 12 | v1.0.0 | @Rounit-TSE-AUT | Final submission release |
Rules:
- The captain cannot approve their own release PR; the other two members both approve.
- If the captain is unavailable, the next person in the rotation takes over and the swap is noted in `docs/team/plan.md`.
- If nothing is releasable in a week, the captain writes why in `docs/team/plan.md` instead of making an empty release.
- A hotfix release (for example v0.3.1) is handled by that week's captain.


## Definition of Done (PRC-04)

A work item is done only when:

- [ ] Acceptance criteria verified on Preview
- [ ] Code reviewed by another person and merged into `preview`
- [ ] CI green (`api`, `database`, `web`, `containers`)
- [ ] Tests added or updated, and they fail when the behaviour breaks
- [ ] Documentation updated (README, ADR, runbook, specs, copilot-instructions) where needed
- [ ] No new Critical or High vulnerabilities
- [ ] Interface changes: loading, empty, error and success states; keyboard accessible
- [ ] Logging/telemetry added for new flows
- [ ] AI assistance disclosed in the PR
- [ ] Work item closed with hours logged
