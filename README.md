# Release Bot

Announces new YouTube uploads in Discord. Paste a channel link or channel ID and a Discord webhook, and it does the rest.

## Setup

You need Node.js 22.12 or newer and a [Neon](https://neon.com) database.

### 1. Server

```
cd server
npm install
```

Create `server/.env`:

```
DATABASE_URL=your-neon-connection-string
ENCRYPTION_KEY=64-character-key
PORT=8080
CLIENT_URL=http://localhost:5173
```

| Variable | Required | What it is |
|---|---|---|
| `DATABASE_URL` | Yes | Neon Postgres connection string |
| `ENCRYPTION_KEY` | Yes | 64 hex characters, used to encrypt webhook URLs |
| `PORT` | No | Server port, `3000` if not set. Use `8080` to match the client |
| `CLIENT_URL` | No | Client address allowed by CORS, `http://localhost:5173` if not set |

Make a key with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create the tables and start:

```
npm run db:push
npm start
```

### 2. Client

In a second terminal:

```
cd client
npm install
```

Create `client/.env` (or copy `.env.example`):

```
VITE_API_URL=http://localhost:8080
```

| Variable | Required | What it is |
|---|---|---|
| `VITE_API_URL` | No | Server address, `http://localhost:8080` if not set |

Then:

```
npm run dev
```

Open `http://localhost:5173`, paste your YouTube channel link and Discord webhook, click **Send test**, then **Save**.

To get a webhook in Discord: right-click a channel, then **Edit Channel > Integrations > Webhooks**.

## How it works

- Every 5 minutes it reads each channel's YouTube RSS feed (no API key).
- Videos already there on the first check are saved and not posted.
- A new video is posted to Discord and marked as sent.
- The same video is never saved twice for the same webhook.
- If sending fails, it tries again on the next check.
- Webhook URLs are encrypted in the database.

In a custom message you can use `{channel}`, `{title}` and `{url}`.

## Routes

| Route | What it does |
|---|---|
| `GET /channels` | List channels |
| `POST /channels` | Add a channel, one webhook per channel |
| `POST /channels/test` | Send a test message, once per channel and webhook |
| `DELETE /channels/:channelId/:webhookId` | Remove a channel |
| `GET /announcements` | List videos and their status |
| `POST /check` | Check now |
| `GET /health` | Check the server is up |

## Folders

```
client/          React, Vite, Tailwind, shadcn
  src/components/  hero, channel form, channel list
  src/lib/api.ts   calls the server
  src/store/       channel list state (Zustand)
server/          Node, Express, Drizzle
  src/index.js     starts the server and the 5 minute cron job
  src/db.js        database tables
  src/routes/      URLs
  src/controllers/ request handling
  src/services/    YouTube, Discord, encryption and main logic
```

## Limitations

- No password, so don't put it online as it is.
- Failed sends are retried with no limit.
- Videos older than 48 hours are not posted, so a long downtime misses some.
- A crash right after posting can post the same video again.
- Run only one copy at a time.
- One webhook per YouTube channel. To change the webhook or message, remove the channel and add it again.
- One test message per channel and webhook, even after removing the channel.

Built with React, Node.js, Express, Neon Postgres, Drizzle and Zod, with help from Claude Code.
