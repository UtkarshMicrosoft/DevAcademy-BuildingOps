# Week 2 Notes (12/15/2026)

Attendees: @UtkarshMicrosoft, @navnsingh, @Rounit-TSE-AUT
Release captain: @UtkarshMicrosoft (@navnsingh shadows)
Goal: release **v0.2.0** with M1 complete, M2 2D map v1, and automatic image publishing.

## Goals

**Frontend: @Rounit-TSE-AUT**
- [ ] M2: 2D floor map v1, data-driven from the API, keyboard accessible
- [ ] Unit detail view from the map (Ana sees 4B as "Your home")
- [ ] First end-to-end test (Playwright): sign in and open the Buildings page
- [ ] ADR frontend framework merged

**Backend: @navnsingh**
- [ ] M1 complete: invite, deactivate and role assignment endpoints (Administrator only)
- [ ] M2 API: floors, units and map layout endpoints with object-level authorization
- [ ] Start M3: lease API design from the M3 spec
- [ ] ADRs API style and authentication merged

**Data and DevOps: @UtkarshMicrosoft**
- [ ] OPS-C04: API/web health checks, separate migrate and seed step, `compose.release.yaml`
- [ ] OPS-C05: `publish.yml` publishes images and runs the smoke test
- [ ] OPS-C06/C07: Gitleaks, npm audit and Trivy image scans in CI
- [ ] DB: migration for M2 map data; seed extended toward 60 units
- [ ] DB-C09: separate database logins for the API and for migrations
- [ ] Release v0.2.0: release PR, tag, GitHub Release with image digests

**Everyone**
- [ ] Merge 1 PR and review 1 PR outside own track
- [ ] AI journal entry and hours logged

## Decisions
- From v0.2.0, every release publishes images to GHCR and is smoke-tested automatically.

## Risks
| Risk | Mitigation | Owner |
|---|---|---|
| Publishing workflow not ready by release day | Merge OPS-C04 early in the week; manual image push as fallback | @UtkarshMicrosoft |
| 2D map scope too large for one week | Ship one floor of Aurora first, more in v0.3.0 | @Rounit-TSE-AUT |
| Moving the API to the limited database login breaks local setups | Document the one-time local database reset in the README | @UtkarshMicrosoft |

## Blockers
- None





# Week 1 Notes (12/08/2026)

Attendees: @UtkarshMicrosoft, @navnsingh, @Rounit-TSE-AUT
Release captain: @UtkarshMicrosoft
Goal: release **v0.1.0** (walking skeleton) by end of week.

## Goals

**Frontend: @Rounit-TSE-AUT**
- [ ] Loading, empty, error states and keyboard access on existing pages
- [ ] Building detail: floors and units view (prep for M2 map)
- [ ] Spec for M2 2D map in `docs/specs/`
- [ ] Draft ADR: frontend framework

**Backend: @navnsingh**
- [ ] Authorization test: resident cannot read another building
- [ ] Demo users (Ana, Mihai, Ioana, Radu) set up in Entra and documented
- [ ] Draft ADRs: API style, authentication
- [ ] Spec for M3 residents and leases

**Data and DevOps: @UtkarshMicrosoft**
- [ ] Team Charter, project plan, release PR template (one docs PR)
- [ ] Backlog with epics M1-M7 on GitHub Projects
- [ ] `database` as required check; enable push protection
- [ ] Data model v0 (ERD + data dictionary) and migration rules
- [ ] Release v0.1.0: release PR, tag, GitHub Release

**Everyone**
- [ ] Merge 1 PR and review 1 PR outside own track
- [ ] AI journal entry and hours logged

## Decisions
- Module owners: Navneet M1, M3, M5, M7; Rounit M2, M4, M6; Utkarsh data/DB and DevOps.
- Release notes via GitHub Releases.

## Risks
| Risk | Mitigation | Owner |
|---|---|---|
| Demo users missing in Entra | Create and test this week | @navnsingh |
| v0.1.0 needs 2 approvals | Both reviewers available on release day | @UtkarshMicrosoft |
| No automatic image publishing yet | Known issue in v0.1.0; fix in v0.2.0 | @UtkarshMicrosoft |

## Blockers
- None
