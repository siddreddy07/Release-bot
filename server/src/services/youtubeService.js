const decode = (text) =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');

// A problem with what the user typed, safe to show on the page
export class InputError extends Error {}

// Accepts a channel ID, or a youtube.com channel link (/channel/, /@name, /c/, /user/)
export async function findChannelId(input) {
  const text = input.trim();
  if (/^UC[\w-]{22}$/.test(text)) return text;

  const path = text.match(/^(?:https?:\/\/)?(?:(?:www|m)\.)?youtube\.com\/([^?#]+)/i)?.[1] ?? '';

  const id = path.match(/^channel\/(UC[\w-]{22})(?=$|\/)/)?.[1];
  if (id) return id;

  const page = path.match(/^(@[^/\s]+|(?:c|user)\/[^/\s]+)/)?.[1];
  if (!page) throw new InputError('Enter a YouTube channel link or channel ID');

  const res = await fetch(`https://www.youtube.com/${page}`, { signal: AbortSignal.timeout(10000) });
  const found = (await res.text()).match(/"externalId":"(UC[\w-]{22})"/)?.[1];
  if (!found) throw new InputError('Could not find that YouTube channel');
  return found;
}

// Returns the channel's name and its latest videos, oldest first
export async function fetchFeed(channelId) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404) throw new InputError("Could not read that channel's feed. Check it, or try again");
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);

  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  const read = (entry, tag) => entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '';

  const videos = entries
    .map((entry) => ({
      videoId: read(entry, 'yt:videoId'),
      title: decode(read(entry, 'title')),
      publishedAt: new Date(read(entry, 'published')),
    }))
    .reverse();

  // The first <name> is the channel's, and it is there even with no videos
  return { name: decode(read(xml, 'name')), videos };
}

export const fetchVideos = async (channelId) => (await fetchFeed(channelId)).videos;
