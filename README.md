# WebFarm Panel

**Live:** [admin.webfarmtech.com](https://admin.webfarmtech.com) (login required)

**One private panel to run a small partnership: the sales pipeline, the money book with a photo of every bill, partner balances and profit shares, client projects, tasks, website enquiries and the blog. Claude can keep it up to date from a chat.**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-mysql2-4479A1?logo=mysql&logoColor=white)

It is an internal tool. There is no signup and no public page, and `robots.ts` keeps it out of search engines.

## What is in it

| Page | What it answers |
| --- | --- |
| **Today** | Who just wrote and who to contact now, best chances first, then this week against its targets, the money position, and what waits for an answer |
| **Pipeline** | Every company by stage, with its next step, history and contact rules |
| **Money** | Money in and out, spending by category, what the business owes each partner, and which bills still need proof |
| **Receipts** | Every bill and payment screenshot, beside the entry it proves |
| **Partners** | Balances, profit shares, capital, questions to approve by share of votes, and a profit planner |
| **Projects** | Price, money received, bills, the partner fee and what is left, for each client project |
| **Tasks** and **Weekly numbers** | Who does what by when, and contacts, conversations, meetings, proposals and wins by week |
| **Enquiries**, **Subscribers**, **Blog** | What the public website sends in, and what goes out on it |
| **History** and **Settings** | Who changed what, logins, the Claude connection, targets, downloads and a full copy |

It is made for a phone first. Bills are photographed, shrunk on the phone and attached in one step, and Android's share sheet can send a payment screenshot straight to its entry. A panel that is left open brings itself up to date when someone comes back to it, so what Claude changed from a chat is there.

## How it is built

- **Money is a double-entry book.** Every entry moves an amount from one account to another, in whole paise. Balances, totals and fees are always worked out from the entries and never stored, so they cannot drift apart. Entries are cancelled with a reason, never deleted.
- **Two kinds of login.** The owner can do everything. A partner sees every detail and can change nothing except their own password. The server refuses any other change from them, and their screens do not show the buttons.
- **Claude writes for the owner, with limits.** It connects by OAuth 2.1 (with PKCE) to a small MCP server with about 30 operations. It cannot delete, cancel, change shares or fees, make logins or publish, and the history marks everything it changed. See [`docs/claude-connection.md`](docs/claude-connection.md).
- **Photos stay out of the chat.** To add a photo, Claude gets an address that takes one file, once, within 20 minutes.
- **Pages are drawn on the server**, with the few interactive parts sent to the browser. The charts are plain SVG written for this panel, checked for colour-blind readers and for both themes.
- **Light and dark.** The panel follows the device until someone presses the sun or the moon. The choice is kept in a cookie, so the server already sends the page in the right colours.

### Security

- Passwords are salted **scrypt** hashes. Sessions are signed, `HttpOnly`, `SameSite` cookies that end everywhere when a password changes or a login is turned off.
- Keys, invite links, sign-in codes and passes are kept only as fingerprints. What a connection was given stops with it, and with the login that allowed it.
- Guessing is limited in the database, so the limit holds on every server and for many tries sent at once.
- The public forms answer browsers only on allowed websites, limit each visitor, and make everything a visitor typed safe before it goes into an email. A web address typed as a name is never mailed to anyone.
- Uploaded files are recognised by their content, not their name, and open only for people who are signed in.
- A content security policy, HSTS, `nosniff` and frame rules are set on every response.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions, Route Handlers) |
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Language | TypeScript 5, strict |
| Database | MySQL or MariaDB through `mysql2` |
| Sign-in | `jose` for signed sessions, Node `crypto` for scrypt |
| Claude connection | `@modelcontextprotocol/server` |
| Email | Nodemailer over Gmail SMTP |
| Tests | Vitest, on a real local database |

```
Website forms          People (phone, computer)          Claude              Blog writer
 allowed origins         session cookie                   OAuth or key        x-api-key
      │                        │                              │                   │
      ▼                        ▼                              ▼                   ▼
┌────────────────────────────────── Next.js on Vercel ───────────────────────────────────┐
│ /api/inquiries          Pages and Server Actions        /api/mcp            /api/blogs  │
│ /api/subscribers        /files  /export                 /api/v1             …/drafts    │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ src/server   one service for each subject, with rights, history and transactions        │
│ src/lib      the rules that need no database: money, shares, planner, dates             │
└───────────────────────────────┬─────────────────────────────────────────────────────────┘
                                ▼
                MySQL: records, history and receipts
```

## Project structure

```
src/
├── app/
│   ├── (panel)/          # The pages behind the login
│   ├── api/              # Website forms, blog writer, Claude connection, health check
│   ├── connect, invite, login
│   ├── files, export     # Receipts and downloads, only for people signed in
│   └── actions.ts        # What the forms in the panel call
├── components/           # Shell, forms, charts and the parts of each page
├── lib/                  # Pure rules, with unit tests
└── server/               # Services, schema, sessions, mail
scripts/
├── hash-password.mjs     # Makes ADMIN_PASSWORD_HASH
└── sample-data.mjs       # Makes a file of invented records, for a demo
tests/
├── unit/                 # Rules
├── db/                   # Services on a local database
└── routes/               # Website forms, blog writer, Claude connection, files
```

Tables are made on the first request, so a new database needs no setup step. The tables this panel added start with `wf_`. The website's own tables (`leads`, `subscribers`, `blogs`, `blog_drafts`, `blog_analytics`) keep their shape. The website saves enquiries and newsletter sign-ups straight into them, so nothing it leaves out may become compulsory there.

## Getting started

You need Node.js 22 or newer and a MySQL 8 or MariaDB database.

```bash
git clone https://github.com/sulthanularief148/internal-crm.git
cd internal-crm
npm install
npm run dev
```

Open http://localhost:3000 and sign in with `ADMIN_EMAIL` and your password.

### Environment variables

Put them in a `.env` file in the project root. All `.env*` files are ignored by git.

| Variable | Needed | What it is |
| --- | --- | --- |
| `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` | Yes | The database |
| `MYSQL_PORT` | No | When it is not 3306 |
| `JWT_SECRET` | Yes | A long random text that signs sessions |
| `ADMIN_EMAIL` | Yes | The owner's first login |
| `ADMIN_PASSWORD_HASH` | Yes* | From `node scripts/hash-password.mjs '<password>'` |
| `ADMIN_PASSWORD` | Yes* | Plain text instead of the hash. *One of the two is needed |
| `NEXT_PUBLIC_SITE_URL` | No | Another website address whose forms may post here |
| `PUBLIC_INTAKE_ORIGINS` | No | More such addresses, separated by commas |
| `SMTP_USER`, `SMTP_PASS` | For email | A Gmail address and its app password |
| `BLOG_API_KEY` | For the blog writer | At least 32 random characters |
| `PORT` | No | Port for the optional `server.js` |

Make random values with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

After the owner chooses a new password in the panel, that one counts. Changing `ADMIN_PASSWORD_HASH` afterwards works again as the way back in.

### Try it with invented data

```bash
node scripts/sample-data.mjs sample.json
```

Bring the file in under **Settings**, on an empty panel only.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serves the production build |
| `npm test` | All tests. The ones with a database need a local one, see `tests/db/setup.ts` |
| `npm run typecheck` | Checks the types |
| `npm run lint` | ESLint |

`server.js` is an optional start file for hosts that need one (`node server.js`).

## Addresses for other programs

| Address | Methods | Who may use it |
| --- | --- | --- |
| `/api/inquiries` | POST | The website's contact form (allowed origins, limited) |
| `/api/subscribers` | POST | The website's newsletter form (allowed origins, limited) |
| `/api/subscribers/verify` | GET | The link in the confirmation email |
| `/api/blogs` | GET, POST, PATCH, DELETE | The blog writer, with `x-api-key` |
| `/api/blogs/drafts` | POST | The blog writer, with `x-api-key` |
| `/api/mcp` | POST | Claude, after the owner allowed it |
| `/api/v1/<operation>` | POST | A program with a key made in Settings. `GET /api/v1` lists the operations |
| `/api/upload/<address>` | POST | One photo, at an address Claude asked for |
| `/api/health` | GET | Anyone. Says if the database answers, and how fast |

## Deployment

The panel runs on **Vercel** as the project `internal-crm`. Merging to `main` puts it live on admin.webfarmtech.com. Add the variables above in the Vercel project settings.

---

Built by Sulthanul Arief — WebFarm Technovate (https://webfarmtech.com) · https://arief.pro
