export async function sendAnnouncement(webhookUrl, template, { channel, title, url }) {
  const content = template
    .replaceAll('{channel}', () => channel)
    .replaceAll('{title}', () => title)
    .replaceAll('{url}', () => url);

  // Only mentions written in the template can ping, not ones inside a video title
  const allowedMentions = {
    parse: /@(everyone|here)/.test(template) ? ['everyone'] : [],
    roles: [...template.matchAll(/<@&(\d+)>/g)].map((match) => match[1]),
  };

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: content.slice(0, 2000), allowed_mentions: allowedMentions }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    const error = new Error(`Discord returned ${res.status}`);
    error.status = res.status;
    throw error;
  }
}
