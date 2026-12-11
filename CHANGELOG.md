# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow Semantic Versioning: 0.x during the project, 1.0.0 at final submission.

## [Unreleased]

### Added

- Repository skeleton: Next.js 16 web app, ASP.NET Core (.NET 10) API, test projects, Compose file with PostgreSQL 18 and Valkey, CI workflow, issue and pull-request templates, Copilot instructions and documentation structure.
- ADR 0001: use PostgreSQL 18 as the database.
- Web app sign-in and sign-out with Microsoft Entra ID (Auth.js, backend-for-frontend): tokens kept only in an encrypted HttpOnly cookie, sign-out from Entra, "not invited yet" message, Overview, Buildings and building detail pages (#24).
- `dotnet-tools.json` tool manifest with `dotnet-ef` 10, and a clear startup error when `ConnectionStrings:Default` is missing (#10).

### Security

- Roles and application claims inside an incoming token are ignored; privileges come only from the database (#24).
- First sign-in links an invited account with one atomic update, so two concurrent sign-ins cannot both receive the same account (#24).
