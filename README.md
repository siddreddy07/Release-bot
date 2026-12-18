# Release Bot

Announces new YouTube uploads in Discord. Paste a channel link and a Discord webhook, and it does the rest.

## Setup

You need Node.js 22 or newer and a [Neon](https://neon.com) database.

1. Install:
   ```
   npm install
   ```
2. Create a `.env` file:
   ```
   DATABASE_URL=your-neon-connection-string
   ENCRYPTION_KEY=64-character-key
   PORT=3000
   ```
   Make a key with:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Create the tables and start:
   ```
   npm run db:push
   npm start
   ```
4. Open `http://localhost:3000`, paste your YouTube channel link and Discord webhook, click **Send test**, then **Save**.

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
| `POST /channels` | Add a channel |
| `POST /channels/test` | Send a test message |
| `DELETE /channels/:channelId/:webhookId` | Remove a channel |
| `GET /announcements` | List videos and their status |
| `POST /check` | Check now |
| `GET /health` | Check the server is up |

## Folders

```
src/
  index.js       starts the server and the 5 minute timer
  db.js          database tables
  routes/        URLs
  controllers/   request handling
  services/      YouTube, Discord, encryption and main logic
  public/        setup page
```

## Limitations

- No password, so don't put it online as it is.
- Failed sends are retried with no limit.
- Videos older than 48 hours are not posted, so a long downtime misses some.
- A crash right after posting can post the same video again.
- Run only one copy at a time.

Built with Node.js, Express, Neon Postgres, Drizzle and Zod, with help from Claude Code.
