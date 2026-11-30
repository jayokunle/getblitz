# GetBlitz — deletion checklist (on or after 2026-12-03)

Everything below is in the Coolify project **GetBlitz** only. Do **not** touch the
servers (`coolify-apps`, `localhost`, `coolify-builder`), their proxies, the team
shared variables (SMTP_* are shared with Sprachflow/Semantik) or other projects.

## 1. Before deleting anything
- [ ] Steuerberater has confirmed the retention period for the `jayokunle` payment
      records (27 payment sessions, 8 PAID, 8 transactions in DB `production`).
- [ ] The encrypted backup from `shutdown/backup.sh` (operator's machine,
      `~/getblitz-shutdown-backup/…dump.gpg`) restores — re-run
      `shutdown/backup.sh --verify <file>` once — and the passphrase is stored safely.
- [ ] No open merchant/customer requests in hello@jayokunle.com (exports, missing payments).

## 2. Delete in Coolify (Project GetBlitz → resource → Danger zone → Delete,
##    tick "delete volumes" and "delete configurations")
| Resource | UUID | Notes |
|---|---|---|
| `getblitz-io-apps` (stopped) | hy5ifixzasfpycsiggyptajs | removes its env vars (incl. secrets) too |
| `Website` (stopped) | rjdcllp6unds5vcaz66ci9v9 | |
| `getblitz-redis-apps` | bvdwvlttxc0rvt3eartno5ie | GetBlitz-only Redis; stop first, then delete |
| `getblitz-postgres-apps` | pjieqqosqag6oavjx70ztuux | **only after step 1**; its backup schedule goes with it — decide separately whether to keep the S3 copies until the retention period ends |

## 3. Notice apps — DELETED 2026-11-30
Since 2026-11-30 the notice is served by the Cloudflare Worker
`getblitz-shutdown-notice` (source `shutdown/notice/worker.js`, routes in the
getblitz.io zone for the apex, www, app. and docs.). The Worker routes take
precedence over the origin, so these can be deleted now (any time, no date gate):
| Resource | UUID | Served before |
|---|---|---|
| `getblitz-shutdown-notice-app` | 30pk0mvzdchbrzni2euhepa7 | app.getblitz.io |
| `getblitz-shutdown-notice-website` | z8c8hnfaynca1qdmgrfopkcz | getblitz.io, www |
Once everything in sections 2 and 3 is gone, delete the (empty) GetBlitz project.

## 4. Outside Coolify (manual)
- GitHub Packages: delete `ghcr.io/jayokunle/getblitz-io` images.
- Qonto: revoke the GetBlitz app connection and delete its webhook (own account).
- Mailjet: rotate the API key that was exposed in the agent transcript, update the team variable.
- GitHub Pages: turn off Pages for the repo (Settings → Pages) and remove the
  docs.getblitz.io custom domain there; the Worker now serves docs.getblitz.io.
- Cloudflare DNS: DONE 2026-11-30. getblitz.io and www now point at the
  placeholder `192.0.2.1`. Keep them proxied (orange cloud) or the Worker routes
  stop applying. `*.getblitz.io` is a Cloudflare Tunnel CNAME (changed outside
  this shutdown); app.getblitz.io stays on the Worker via its route. Leave
  `local.*` tunnels, MX and TXT records alone.
- If you let getblitz.io lapse: delete the Worker `getblitz-shutdown-notice` and its routes.
- Domain getblitz.io: renewal decision (keep ≥ 12 months to avoid domain takeover of old widget/API URLs is recommended).
