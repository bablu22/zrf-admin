# AWS Amplify — deploy zrf-admin (same idea as the public site)

Day-to-day: **change code → `git push origin main` → GitHub Actions starts an Amplify job → admin updates.**

You do **not** build Next.js on your laptop. Amplify runs `amplify.yml` in the cloud (`npm ci` + `next build`).

This repo is the **admin portal** (`admin.zrf.info`). It is a **second** Amplify app. Do not reuse the `zrf-client` Amplify app or App ID.

**Region:** `ap-south-1` (Mumbai). Keep the Console top-right on this region.

---

## Scratch pad (fill this in as you go)

```text
AWS account ID (12 digits):     573199225945
Region:                         ap-south-1
Amplify app name:               zrf-admin
Amplify app ID:                 ________________   (d1xxxxxxxx, from Amplify console)
Amplify default URL:            https://main.______.amplifyapp.com
Custom domain:                  https://admin.zrf.info
Backend API URL:                https://api.zrf.info/api/v1
```

**Names you must type exactly**

| What | Exact name |
| --- | --- |
| GitHub repo | `zrf-admin` (not `zrf-client` or `zrf-server`) |
| Branch | `main` |
| Amplify app | `zrf-admin` |
| GitHub workflow | `.github/workflows/deploy.yml` |
| Build spec | `amplify.yml` (repo root) |
| Custom domain | `admin.zrf.info` |
| GitHub IAM user (reuse) | `github-ecs-deploy` |

---

## How a push is deployed

```
git push origin main
        ↓
GitHub Actions  (.github/workflows/deploy.yml)
        ↓
aws amplify start-job   (same AWS keys as ECS / zrf-client)
        ↓
Amplify runs amplify.yml  →  npm ci  →  next build  →  Hosting Compute
        ↓
Live admin updates
```

`NEXT_PUBLIC_*` and `NEXTAUTH_*` are set in the **Amplify Console**, not in GitHub Secrets. GitHub only holds AWS keys + `AMPLIFY_APP_ID`.

---

## Step 0 — Before you start

- [ ] `zrf-admin` is on GitHub. You can push to `main`.
- [ ] Files exist at the **repo root**: `amplify.yml`, `.github/workflows/deploy.yml`.
- [ ] ECS backend is up (`/health` returns 200).
- [ ] IAM user `github-ecs-deploy` already has the Amplify policy from the public-site setup. If `zrf-client` deploys already work, **skip Step 1**.

HTTPS admin cannot call an HTTP ALB (mixed content). For production use `https://api.zrf.info/api/v1`.

---

## Step 1 — IAM (skip if you already did this for zrf-client)

The policy on `github-ecs-deploy` uses `Resource: "*"`, so the same user can start jobs for **both** Amplify apps.

**Direct link:** https://console.aws.amazon.com/iam/home#/users/github-ecs-deploy

If the inline policy `github-amplify-deploy` is missing, paste `infra/github-amplify-deploy-policy.json` as an inline policy (same JSON as the public site).

- [ ] User `github-ecs-deploy` can call `amplify:StartJob`.

---

## Step 2 — Create a **new** Amplify app (do not open zrf-client)

**Direct link:** https://ap-south-1.console.aws.amazon.com/amplify/apps?region=ap-south-1

**Or:** Search → `Amplify` → **AWS Amplify**.

1. Click **Create new app** (or **New app** → **Host web app**).
2. Choose **GitHub** → **Next**.
3. Authorize GitHub if AWS asks. The Amplify GitHub App must include the `zrf-admin` repo.
4. **Repository:** `zrf-admin` — **not** `zrf-client`.
5. **Branch:** `main`.
6. **App name:** `zrf-admin`.
7. Amplify must show **Next.js – SSR** (platform **WEB_COMPUTE**). If it says only static Web, stop.
8. **Build settings:** use the repo file `amplify.yml`. Confirm:
   - `baseDirectory: .next`
   - cache includes `node_modules/**/*` and `.next/cache/**/*`
9. **Advanced settings** → **Environment variables** — add the table in Step 3 **now** if the wizard shows it.
10. Click **Save and deploy**. The first build may start automatically. That is OK.

When the app opens, copy **App ID** (looks like `d1a2b3c4d5efgh`) onto the scratch pad.  
App settings → **General** also shows App ID.

- [ ] App `zrf-admin` exists. App ID is on the scratch pad. It is **different** from the public site App ID.

---

## Step 3 — Environment variables (Amplify Console, not GitHub)

1. Open the app `zrf-admin`.
2. Left: **Hosting** → **Environment variables**.
3. **Manage variables** / **Add variable**. Add every row:

| Variable | Example value |
| --- | --- |
| `NEXT_PUBLIC_BASE_API_URL` | `https://api.zrf.info/api/v1` |
| `NEXT_PUBLIC_API_URL` | same as above |
| `NEXT_PUBLIC_SITE_URL` | `https://admin.zrf.info` |
| `NEXT_PUBLIC_SITE_NAME` | `zrf` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | your Cloudinary cloud name |
| `NEXTAUTH_URL` | `https://admin.zrf.info` |
| `NEXTAUTH_SECRET` | a long random string (not the API URL) |

No trailing slash on URLs. Do **not** add `DATABASE_URL` or JWT here.

Generate `NEXTAUTH_SECRET`:

```text
openssl rand -base64 32
```

4. Apply to branch **`main`** → **Save**.
5. **Hosting** → **Build settings** → live package / Node: **20**.

Until the custom domain is live, you can set `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the default Amplify URL (`https://main.<app-id>.amplifyapp.com`), then change them to `https://admin.zrf.info` and **rebuild**.

- [ ] Variables saved on branch `main`.

---

## Step 4 — Turn off Amplify auto-build

If both Amplify auto-build **and** GitHub Actions run, every push builds **twice**, and Actions fails with `LimitExceededException`.

1. Amplify app `zrf-admin` → **Hosting** → **Build settings** (or the **main** branch page).
2. **Enable auto-build** / **Automatic builds on every push** → **Off**.
3. Save.

- [ ] Auto-build is off. Deploys come from GitHub Actions.

---

## Step 5 — GitHub secrets (this **admin** repo)

In the **`zrf-admin`** GitHub repo:

**Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

| Secret | Value |
| --- | --- |
| `AWS_ACCESS_KEY_ID` | same key as ECS / zrf-client |
| `AWS_SECRET_ACCESS_KEY` | same secret as ECS / zrf-client |
| `AWS_REGION` | `ap-south-1` |
| `AMPLIFY_APP_ID` | App ID from Step 2 for **zrf-admin** |

Do **not** paste the public-site App ID here.

- [ ] Four GitHub secrets exist on `zrf-admin`.

---

## Step 6 — CORS on ECS (admin origin)

Secrets Manager → `zrf/production`:

- `CROSS_ORIGIN_ADMIN` = `https://admin.zrf.info`
- `RESET_PASS_UILINK` = `https://admin.zrf.info`

Then ECS → `zrf-server-service` → **Update** → **Force new deployment** so the task picks up the secret (and the `admin.zrf.info` origin in code).

If you test on the default `*.amplifyapp.com` URL **before** the custom domain, temporarily set `CROSS_ORIGIN_ADMIN` to that exact Amplify URL, then switch it to `https://admin.zrf.info` after Step 7.

- [ ] Browser on the admin origin has no CORS errors.

---

## Step 7 — First deploy from GitHub Actions

1. Commit and push if `amplify.yml` and `.github/workflows/deploy.yml` are not on `main` yet:

```text
git add amplify.yml .github/workflows/deploy.yml README_AMPLIFY.md infra/github-amplify-deploy-policy.json .npmrc next.config.js package.json .gitignore .env.example src/config/env.ts
git commit -m "Add Amplify CI/CD for admin"
git push origin main
```

Do **not** commit `.env`.

2. GitHub → **Actions** → **Deploy to AWS Amplify**.
3. The job waits until Amplify status is `SUCCEED` (often 4–10 minutes the first time).
4. Amplify → **Hosting** → **Deployments** — the same job should be green.
5. Open `https://main.<app-id>.amplifyapp.com`.

- [ ] Default Amplify URL loads the login page.

---

## Step 8 — Custom domain `admin.zrf.info`

1. Amplify app `zrf-admin` → **Hosting** → **Custom domains** → **Add domain**.
2. Domain: `zrf.info` (same Route 53 zone as the public site).
3. Add **only** `admin.zrf.info`. Do **not** add `zrf.info` or `www` here — those belong to `zrf-client`.
4. **Configure** / **Save**. Wait until SSL is **Available**.
5. After the domain is live, set Amplify env `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `https://admin.zrf.info` if they still point at `amplifyapp.com`, then run the GitHub workflow again.

Then open `https://admin.zrf.info`.

- [ ] `https://admin.zrf.info` shows a padlock and the login page.

---

## Everyday

```text
git push origin main
```

GitHub Actions → Amplify job → live admin. Same mental model as `zrf-client`.

Manual run: GitHub → **Actions** → **Deploy to AWS Amplify** → **Run workflow**.

Change API URL: Amplify → Environment variables → save → **Run workflow**. `NEXT_PUBLIC_*` needs a new **build**.

---

## If something fails

| Symptom | Check |
| --- | --- |
| Actions: `AMPLIFY_APP_ID is missing` | GitHub secret on **zrf-admin**, not zrf-client |
| Actions: `AccessDenied` `amplify:StartJob` | Step 1 IAM policy |
| Two builds / `LimitExceededException` | Auto-build still ON (Step 4) |
| `npm ci` peer conflict | `.npmrc` has `legacy-peer-deps=true` |
| Build output exceeds 220MB | Amplify job log; we strip `.next/cache` after build |
| Login page loads, APIs fail CORS | Step 6 `CROSS_ORIGIN_ADMIN` |
| Mixed content | HTTPS admin + HTTP ALB — use `https://api.zrf.info` |
| NextAuth errors | `NEXTAUTH_URL` must be the **admin** origin, not the API |
| Blank / static-only | Platform WEB_COMPUTE; `amplify.yml` `baseDirectory: .next` |
