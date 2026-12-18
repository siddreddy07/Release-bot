const decode = (text) =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');

// Accepts a channel link, @handle or channel ID
export async function findChannelId(input) {
  const id = input.match(/UC[\w-]{22}/)?.[0];
  if (id) return id;

  const handle = input.match(/^(?:(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/)?(@[^/?#\s]+)/)?.[1];
  if (!handle) throw new Error('Enter a YouTube channel link like https://www.youtube.com/@name');

  const res = await fetch(`https://www.youtube.com/${handle}`, { signal: AbortSignal.timeout(10000) });
  const found = (await res.text()).match(/"externalId":"(UC[\w-]{22})"/)?.[1];
  if (!found) throw new Error('Could not find that YouTube channel');
  return found;
}

// Returns the channel's latest videos, oldest first
export async function fetchVideos(channelId) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);

  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  const read = (entry, tag) => entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '';

  return entries
    .map((entry) => ({
      videoId: read(entry, 'yt:videoId'),
      channelName: decode(read(entry, 'name')),
      title: decode(read(entry, 'title')),
      publishedAt: new Date(read(entry, 'published')),
    }))
    .reverse();
}
