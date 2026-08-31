# Removing unused database tables

Your database (`u652341625_webfarm_tech`) has **186 tables**. The application
now uses **47**. The other **139** are left over from the removed modules
(discovery, enrichment, website scanner, audit reporting, outreach, WhatsApp,
SaaS billing, multi-tenant organizations).

Nothing breaks if you leave them — they are just clutter. But they make the
schema hard to reason about and hide which tables actually matter.

## The keep-list is generated, not hand-written

`scripts/keep-tables.json` is produced from every `CREATE TABLE` the code
issues. If a table is not in that file, no code path reads or writes it.

Regenerate it after schema changes:

```bash
grep -ohE "CREATE TABLE IF NOT EXISTS [a-z_]+" -r src --include=*.ts \
  | sed 's/.*EXISTS //' | sort -u
```

## Step 1 — Back up first (not optional)

```bash
mysqldump -h <MYSQL_HOST> -u <MYSQL_USER> -p <MYSQL_DATABASE> > backup-$(date +%F).sql
```

Dropping a table is not reversible. Do not skip this.

## Step 2 — See what would be dropped

```bash
node scripts/db-prune.mjs
```

Dry run. It reads credentials from `.env`, compares the live schema against the
keep-list, and separates unused tables that are **empty** from ones that
**still hold rows**.

At the time of writing:

- **133 unused tables are empty** — safe to drop.
- **6 unused tables still contain data** — read the next section before dropping.

## Step 3 — Deal with the six tables that hold data

| Table | Rows | What it was |
| --- | --- | --- |
| `users` | 4 | Old login accounts. Superseded by `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`. |
| `organizations` | 3 | Multi-tenant workspaces. Tenant scoping is gone. |
| `growth_import_sessions` | 10 | Lead-import runs from the removed discovery pipeline. |
| `followups` | 3 | Follow-up reminders, feature removed. |
| `commercial_customers` | 2 | Superseded by `company_research`. |
| `company_audits` | 1 | Website audit results, feature removed. |

Export anything you want to keep before dropping:

```bash
mysqldump -h <HOST> -u <USER> -p <DB> users organizations followups > legacy-data.sql
```

`users` is worth a look before it goes — it holds the email addresses and
password hashes of the four accounts that could previously sign in. The hashes
are useless now (login no longer consults the database), but the addresses may
tell you who had access.

## Step 4 — Drop

```bash
node scripts/db-prune.mjs --apply
```

Or review the statements yourself first:

```bash
node scripts/db-prune.mjs --sql > drop-unused.sql
less drop-unused.sql
mysql -h <HOST> -u <USER> -p <DB> < drop-unused.sql
```

The script wraps the drops in `SET FOREIGN_KEY_CHECKS = 0/1`, because some
removed tables reference each other and the drop order would otherwise matter.

## Step 5 — Confirm

```bash
node scripts/db-prune.mjs
```

Should report `Unused: 0`. Then load the app and check that leads, subscribers,
blogs, invoices and projects all still render.

## A note on how tables get created

There are no migrations. `initTables()` runs `CREATE TABLE IF NOT EXISTS` for
all 47 tables on the first database call after a cold start. So a dropped table
that the app still needs is silently recreated — empty. That is a safety net
against dropping too much, but it is not a substitute for the backup: the
**data** is not coming back, only the empty shell.

This is also why the table count grew to 186 in the first place. Every module
ever added created its tables on boot, and nothing ever removed them when the
module was deleted.
