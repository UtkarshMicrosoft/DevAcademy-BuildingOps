# Building Operations Platform

> Working name. Replace it with your team's product name.

A web platform for the day-to-day operations of residential buildings: units and a live 2D floor map, residents and leases, maintenance work orders, utility meters and monthly charges, announcements and notifications, dashboards and an audit trail.

DevAcademy 2026–2027 capstone project.

## Tech stack

| Part | Technology | Folder |
|---|---|---|
| Web app | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS | `src/web` |
| API | ASP.NET Core on .NET 10 (modular monolith) | `src/api` |
| Database | PostgreSQL 18 (see `docs/adr/0001-use-postgresql-as-database.md`) | `src/db` |
| Cache | Valkey 8 | `compose.yaml` |
| Containers | Podman + Compose (Docker Desktop is not allowed) | `compose.yaml`, `infra/` |
| CI | GitHub Actions | `.github/workflows/` |

## 1. Install the tools (once per laptop)

Open **PowerShell as administrator**:

```powershell
wsl --update
wsl --install --no-distribution
# Restart the PC, then:
winget install -e --id Git.Git
winget install -e --id Microsoft.VisualStudioCode
winget install -e --id Microsoft.DotNet.SDK.10
winget install -e --id OpenJS.NodeJS.LTS
winget install -e --id RedHat.Podman-Desktop
winget install -e --id GitHub.cli
```

Then:

1. Open **Podman Desktop** and click **Start onboarding**. Let it install Podman and Compose and create the Podman machine.
2. Close and reopen PowerShell (normal, not administrator) and tell Git who you are, using your Microsoft email:

   ```powershell
   git config --global user.name  "Your Name"
   git config --global user.email "alias@microsoft.com"
   ```

> **Windows tip:** in PowerShell, type `npm.cmd` and `npx.cmd` instead of `npm` and `npx`. Plain `npm` can fail with *"running scripts is disabled on this system"*; the `.cmd` versions avoid that.

## 2. Get the code (once)

```powershell
cd $HOME
mkdir dev -Force
cd dev
git clone <repository URL>
cd <repository folder>
git switch preview
Copy-Item .env.example .env
dotnet restore BuildingOps.slnx
dotnet tool restore
cd src/web
npm.cmd ci
cd ../..
code .
```

When VS Code asks *"Do you want to install the recommended extensions?"*, click **Install**.

## 3. Run it locally

### Run the API locally (first time only)

`dotnet run` does **not** read the `.env` file. Compose passes `.env` values only to the
containers, so the API running on your machine needs its own connection string.
Use the same database name, user and password as your `.env`.

**Option A: user-secrets (recommended, set once).** Stored in your user profile, outside the repo:

```powershell
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=buildingops;Username=buildingops_admin;Password=local-dev-only-change-me" --project src/api
dotnet user-secrets list --project src/api
```

**Option B: environment variable (this terminal only).** Lost when the terminal closes:

```powershell
$env:ConnectionStrings__Default = "Host=localhost;Port=5432;Database=buildingops;Username=buildingops_admin;Password=local-dev-only-change-me"
```

The password above is the local-only default from `.env.example`; if you changed `.env`, use your value.
Never put the connection string in `appsettings*.json`.

Then start the database and the API:

```powershell
podman compose up -d db cache
dotnet run --project src/api
```

If the connection string is missing, the API stops at startup with a message pointing here.
On a fresh database the log shows one `fail ... __EFMigrationsHistory` line before
`Applying migration`. That is expected and appears only once.

### Run the web app locally (first time only)

The web app signs users in with **Microsoft Entra ID** and then calls the API for them.
It is a *backend-for-frontend*: the Entra tokens stay on the server inside an encrypted,
HttpOnly cookie and never reach the browser.

**1. Register the web app in Entra** (once per tenant). In the [Microsoft Entra admin center](https://entra.microsoft.com):

1. **App registrations > New registration.** Name: `BuildingOps Web`. Supported account types: *Accounts in this organizational directory only*.
2. Redirect URI: platform **Web**, value `http://localhost:3000/api/auth/callback/microsoft-entra-id`. Click **Register**.
3. **Authentication > Add URI** under *Web*: `http://localhost:3000/signed-out` (Entra returns here after sign-out). **Save**.
4. **Certificates & secrets > New client secret.** Copy the **Value** now; it is shown only once.
5. **API permissions > Add a permission > My APIs >** your API registration **> access_as_user > Add permissions**, then **Grant admin consent**.
6. From **Overview**, copy the **Application (client) ID** and the **Directory (tenant) ID**.

**2. Create `src/web/.env.local`** (git-ignored, never commit it):

```powershell
cd src/web
Copy-Item .env.example .env.local
node -e "console.log(require('crypto').randomBytes(33).toString('base64'))"
```

The last command prints a random value. Paste it after `AUTH_SECRET=` in `.env.local`
(`npx auth secret` does the same, but it downloads a package from the public npm registry,
which the corporate network blocks). Then fill in the rest:

| Setting | Value |
|---|---|
| `AUTH_MICROSOFT_ENTRA_ID_ID` | Application (client) ID of **BuildingOps Web** |
| `AUTH_MICROSOFT_ENTRA_ID_SECRET` | The client secret **Value** from step 4 |
| `AUTH_MICROSOFT_ENTRA_ID_ISSUER` | `https://login.microsoftonline.com/<Directory (tenant) ID>/v2.0` |
| `API_SCOPE` | `api://<API client ID>/access_as_user` |
| `API_BASE_URL` | `http://localhost:5062` |
| `APP_BASE_URL` | `http://localhost:3000` |

**3. Configure trusted demo account links** (required). In Entra, open each demo user and copy the **Object ID** (not email, UPN or display name). Return to the repository root and set API user-secrets:

```powershell
cd ../..
dotnet user-secrets set "Seed:DemoEntraObjectIds:Radu" "<object-id-of-radu>" --project src/api
dotnet user-secrets set "Seed:DemoEntraObjectIds:Mihai" "<object-id-of-mihai>" --project src/api
dotnet user-secrets set "Seed:DemoEntraObjectIds:Ioana" "<object-id-of-ioana>" --project src/api
dotnet user-secrets set "Seed:DemoEntraObjectIds:Ana" "<object-id-of-ana>" --project src/api
```

For an existing local database seeded before these values were configured, run the explicit backfill command once:

```powershell
dotnet run --project src/api -- --backfill-demo-entra-object-ids
```

When running the full stack with Podman Compose (`podman compose up --build`), the API container does not read host user-secrets. Set `Seed__DemoEntraObjectIds__Radu`, `Seed__DemoEntraObjectIds__Mihai`, `Seed__DemoEntraObjectIds__Ioana`, and `Seed__DemoEntraObjectIds__Ana` in `.env` (see `.env.example`). For an existing Compose database seeded before those values were set, run the backfill in the API container once:

```powershell
podman compose run --rm api --backfill-demo-entra-object-ids
```

The backfill links only unlinked accounts and fails safely on duplicate/conflicting links.

**4. Start everything** (three terminals, from the repository root):

```powershell
# Terminal 1: database and cache
podman compose up -d db cache

# Terminal 2: API on http://localhost:5062
dotnet run --project src/api

# Terminal 3: web app on http://localhost:3000
cd src/web
npm.cmd ci
npm.cmd run dev
```

Open <http://localhost:3000>. You are sent to the sign-in page; sign in with one of the demo
users (for example `ana@<your tenant domain>`). Each demo user must exist in your Entra tenant
with the same email as in the seed data and the configured object IDs above.

**5. Check that it works**

| Sign in as | Expected |
|---|---|
| Ana (Resident) | Overview and Buildings show **Aurora Residence** only; unit 4B is marked *Your home* |
| Mihai (Building manager) | Both buildings |
| Radu (Administrator) | Both buildings; role shown as Administrator |
| A tenant user who is not in the seed | "Your account has not been invited yet." |
| Anyone, after **Sign out** | Entra signs you out and you land on "You're signed out"; opening `/` asks you to sign in again |

In the browser developer tools (**F12 > Application**), *Local storage* and *Session storage* are empty and
the only BuildingOps cookies are `authjs.*` cookies marked **HttpOnly**. No token is visible to JavaScript.

**Common problems**

- *"... is not set. Add it to src/web/.env.local"*: a setting is missing; restart `npm run dev` after editing `.env.local`.
- *"We can't reach BuildingOps right now"*: the API is not running, or `API_BASE_URL` is wrong.
- Entra error **AADSTS50011** (redirect URI mismatch): the redirect URI in step 1.2 must match exactly.
- Entra error **AADSTS65001** (consent): grant admin consent in step 1.5.
- Demo users always get "not invited yet": one or more `Seed:DemoEntraObjectIds:*` values are missing, wrong, or not backfilled for an existing database.

## 4. How we work with Git

- `preview` is the integration trunk and the **default branch**. `main` is the release line and receives one release pull request from `preview` every week.
- Never commit directly to `preview` or `main`. Branch protection blocks it anyway.

**Every piece of work:**

```powershell
git switch preview
git pull
git switch -c feature/<alias>/<item>-<short-description>
# ... change code, run the checks above ...
git add -A
git commit -m "feat: short description (#<item>)"
git push -u origin feature/<alias>/<item>-<short-description>
```

Then on GitHub:

1. Open a pull request **into `preview`** and fill in the template.
2. Wait for the checks to turn green and for at least one teammate to approve.
3. Click **Squash and merge**. The branch is deleted automatically.
4. Everyone updates: `git switch preview` then `git pull`.

**Keep your branch up to date** while you work:

```powershell
git switch preview
git pull
git switch <your-branch>
git merge preview
```

**Rules (Section 11 of the requirements):**

- Branch names: `<type>/<alias>/<item>-<description>`. Types: `feature`, `fix`, `refactor`, `test`, `docs`, `chore`, `spike`.
- Commit messages: Conventional Commits with a work item, for example `feat: add unit list endpoint (#42)`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `perf`.
- Branch → `preview`: **squash merge**. `preview` → `main` (weekly release): **merge commit**.
- Merge into `preview` at least once a week. Branches should live 3 working days or less.
- Keep pull requests under about 400 changed lines. Review at least one pull request per week, including one outside your track.

## 5. Repository structure

```text
/
├── .github/
│   ├── workflows/ci.yml           # CI on every pull request
│   ├── ISSUE_TEMPLATE/            # user story, task, bug
│   ├── pull_request_template.md
│   ├── copilot-instructions.md    # repository AI context (AI-02)
│   ├── prompts/                   # team prompt library (AI-09)
│   └── dependabot.yml
├── AGENTS.md                      # instructions for AI coding agents (AI-02)
├── CODEOWNERS
├── src/
│   ├── web/                       # Next.js app
│   ├── api/                       # ASP.NET Core API (modular monolith)
│   │   ├── Modules/               # Buildings, Residents, Leases, Maintenance, Billing, Notifications, Audit
│   │   └── Shared/                # Auth, Validation, Caching, Persistence, Telemetry
│   ├── worker/                    # optional separate background worker
│   └── db/                        # migrations, procedures, views, triggers, seed
├── tests/
│   ├── Api.UnitTests/
│   ├── Api.IntegrationTests/
│   ├── db/
│   ├── web/
│   └── e2e/                       # Playwright
├── infra/                         # Dockerfiles, Bicep
├── docs/                          # ADRs, architecture, specs, operations, AI journals
├── compose.yaml
├── global.json                    # pins the .NET 10 SDK
├── BuildingOps.slnx
├── CHANGELOG.md
└── README.md
```

## 6. Documentation

See [`docs/README.md`](docs/README.md).
